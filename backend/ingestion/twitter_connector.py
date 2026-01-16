"""
Twitter/X API Connector
Streams tweets mentioning stock tickers in real-time
"""

import os
import json
import logging
import re
from typing import List, Optional, Set
from datetime import datetime
import tweepy
from kafka import KafkaProducer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class TwitterConnector:
    """Connects to Twitter API and streams tweets to Kafka"""
    
    def __init__(
        self,
        api_key: str,
        api_secret: str,
        bearer_token: str,
        kafka_bootstrap_servers: str = "localhost:9092",
        kafka_topic: str = "raw_data"
    ):
        self.bearer_token = bearer_token
        self.kafka_topic = kafka_topic
        
        # Initialize Twitter client
        self.client = tweepy.Client(
            bearer_token=bearer_token,
            wait_on_rate_limit=True
        )
        
        # Initialize Kafka producer
        self.producer = KafkaProducer(
            bootstrap_servers=kafka_bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode('utf-8')
        )
        
        # Ticker symbols to track
        self.tracked_tickers: Set[str] = set()
        
        logger.info("Twitter connector initialized")
    
    def add_tickers(self, tickers: List[str]):
        """Add tickers to track"""
        self.tracked_tickers.update([t.upper() for t in tickers])
        logger.info(f"Now tracking {len(self.tracked_tickers)} tickers")
    
    def extract_tickers(self, text: str) -> List[str]:
        """Extract ticker symbols from text"""
        # Match $TICKER or TICKER in all caps
        pattern = r'\$([A-Z]{1,5})\b|(?<!\w)([A-Z]{2,5})(?!\w)'
        matches = re.findall(pattern, text.upper())
        
        tickers = []
        for match in matches:
            ticker = match[0] if match[0] else match[1]
            if ticker in self.tracked_tickers:
                tickers.append(ticker)
        
        return list(set(tickers))
    
    def process_tweet(self, tweet):
        """Process and send tweet to Kafka"""
        try:
            # Extract relevant data
            data = {
                'source': 'twitter',
                'id': tweet.id,
                'text': tweet.text,
                'author_id': tweet.author_id,
                'created_at': tweet.created_at.isoformat() if tweet.created_at else None,
                'metrics': {
                    'retweet_count': getattr(tweet, 'public_metrics', {}).get('retweet_count', 0),
                    'reply_count': getattr(tweet, 'public_metrics', {}).get('reply_count', 0),
                    'like_count': getattr(tweet, 'public_metrics', {}).get('like_count', 0),
                    'quote_count': getattr(tweet, 'public_metrics', {}).get('quote_count', 0),
                },
                'tickers': self.extract_tickers(tweet.text),
                'ingested_at': datetime.utcnow().isoformat()
            }
            
            # Only send if tickers found
            if data['tickers']:
                self.producer.send(self.kafka_topic, value=data)
                logger.info(f"Sent tweet {tweet.id} with tickers {data['tickers']}")
            
        except Exception as e:
            logger.error(f"Error processing tweet: {e}")
    
    def search_recent_tweets(self, query: str, max_results: int = 100):
        """Search recent tweets (last 7 days)"""
        try:
            tweets = self.client.search_recent_tweets(
                query=query,
                max_results=max_results,
                tweet_fields=['created_at', 'public_metrics', 'author_id'],
                expansions=['author_id']
            )
            
            if tweets.data:
                for tweet in tweets.data:
                    self.process_tweet(tweet)
                
                logger.info(f"Processed {len(tweets.data)} tweets for query: {query}")
            
        except Exception as e:
            logger.error(f"Error searching tweets: {e}")
    
    def stream_tweets(self, tickers: List[str]):
        """Stream tweets mentioning tickers in real-time"""
        self.add_tickers(tickers)
        
        # Build search query
        # Twitter API v2 allows OR queries
        ticker_queries = [f"${ticker}" for ticker in tickers]
        query = " OR ".join(ticker_queries)
        
        logger.info(f"Starting to stream tweets with query: {query}")
        
        # For continuous streaming, you'd use Twitter Streaming API
        # This is a simplified version using search
        while True:
            try:
                self.search_recent_tweets(query, max_results=100)
                
                # Sleep to respect rate limits
                import time
                time.sleep(60)  # Search every minute
                
            except KeyboardInterrupt:
                logger.info("Stopping Twitter stream")
                break
            except Exception as e:
                logger.error(f"Error in stream loop: {e}")
                import time
                time.sleep(300)  # Wait 5 minutes on error
    
    def close(self):
        """Close connections"""
        self.producer.close()
        logger.info("Twitter connector closed")


def main():
    """Main function to run Twitter connector"""
    # Load from environment variables
    api_key = os.getenv('TWITTER_API_KEY')
    api_secret = os.getenv('TWITTER_API_SECRET')
    bearer_token = os.getenv('TWITTER_BEARER_TOKEN')
    
    if not all([api_key, api_secret, bearer_token]):
        logger.error("Missing Twitter API credentials in environment variables")
        return
    
    # Initialize connector
    connector = TwitterConnector(
        api_key=api_key,
        api_secret=api_secret,
        bearer_token=bearer_token
    )
    
    # Track popular tickers
    tickers = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'GOOGL', 'AMZN', 'META', 'AMD']
    
    try:
        connector.stream_tweets(tickers)
    finally:
        connector.close()


if __name__ == "__main__":
    main()
