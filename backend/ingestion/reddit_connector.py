"""
Reddit API Connector
Fetches posts from finance-related subreddits
"""

import os
import json
import logging
import re
from typing import List, Set
from datetime import datetime
import praw
from kafka import KafkaProducer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class RedditConnector:
    """Connects to Reddit API and fetches posts to Kafka"""
    
    def __init__(
        self,
        client_id: str,
        client_secret: str,
        user_agent: str,
        kafka_bootstrap_servers: str = "localhost:9092",
        kafka_topic: str = "raw_data"
    ):
        self.kafka_topic = kafka_topic
        
        # Initialize Reddit client
        self.reddit = praw.Reddit(
            client_id=client_id,
            client_secret=client_secret,
            user_agent=user_agent
        )
        
        # Initialize Kafka producer
        self.producer = KafkaProducer(
            bootstrap_servers=kafka_bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode('utf-8')
        )
        
        # Subreddits to monitor
        self.subreddits = [
            'wallstreetbets',
            'stocks',
            'investing',
            'StockMarket',
            'options',
            'pennystocks'
        ]
        
        # Ticker symbols to track
        self.tracked_tickers: Set[str] = set()
        
        logger.info("Reddit connector initialized")
    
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
    
    def process_submission(self, submission):
        """Process Reddit submission and send to Kafka"""
        try:
            # Combine title and selftext for analysis
            full_text = f"{submission.title} {submission.selftext}"
            tickers = self.extract_tickers(full_text)
            
            # Only process if tickers found
            if not tickers:
                return
            
            data = {
                'source': 'reddit',
                'id': submission.id,
                'subreddit': str(submission.subreddit),
                'title': submission.title,
                'text': submission.selftext,
                'author': str(submission.author) if submission.author else '[deleted]',
                'created_at': datetime.fromtimestamp(submission.created_utc).isoformat(),
                'url': f"https://reddit.com{submission.permalink}",
                'metrics': {
                    'score': submission.score,
                    'upvote_ratio': submission.upvote_ratio,
                    'num_comments': submission.num_comments,
                },
                'tickers': tickers,
                'ingested_at': datetime.utcnow().isoformat()
            }
            
            self.producer.send(self.kafka_topic, value=data)
            logger.info(f"Sent Reddit post {submission.id} with tickers {tickers}")
            
        except Exception as e:
            logger.error(f"Error processing submission: {e}")
    
    def process_comment(self, comment):
        """Process Reddit comment and send to Kafka"""
        try:
            tickers = self.extract_tickers(comment.body)
            
            # Only process if tickers found
            if not tickers:
                return
            
            data = {
                'source': 'reddit_comment',
                'id': comment.id,
                'subreddit': str(comment.subreddit),
                'text': comment.body,
                'author': str(comment.author) if comment.author else '[deleted]',
                'created_at': datetime.fromtimestamp(comment.created_utc).isoformat(),
                'url': f"https://reddit.com{comment.permalink}",
                'metrics': {
                    'score': comment.score,
                },
                'tickers': tickers,
                'ingested_at': datetime.utcnow().isoformat()
            }
            
            self.producer.send(self.kafka_topic, value=data)
            logger.info(f"Sent Reddit comment {comment.id} with tickers {tickers}")
            
        except Exception as e:
            logger.error(f"Error processing comment: {e}")
    
    def fetch_hot_posts(self, subreddit_name: str, limit: int = 100):
        """Fetch hot posts from a subreddit"""
        try:
            subreddit = self.reddit.subreddit(subreddit_name)
            
            for submission in subreddit.hot(limit=limit):
                self.process_submission(submission)
                
                # Also process top comments
                submission.comments.replace_more(limit=0)
                for comment in submission.comments.list()[:10]:  # Top 10 comments
                    self.process_comment(comment)
            
            logger.info(f"Processed hot posts from r/{subreddit_name}")
            
        except Exception as e:
            logger.error(f"Error fetching from r/{subreddit_name}: {e}")
    
    def fetch_new_posts(self, subreddit_name: str, limit: int = 100):
        """Fetch new posts from a subreddit"""
        try:
            subreddit = self.reddit.subreddit(subreddit_name)
            
            for submission in subreddit.new(limit=limit):
                self.process_submission(submission)
            
            logger.info(f"Processed new posts from r/{subreddit_name}")
            
        except Exception as e:
            logger.error(f"Error fetching from r/{subreddit_name}: {e}")
    
    def stream_subreddits(self, tickers: List[str]):
        """Continuously monitor subreddits for new posts"""
        self.add_tickers(tickers)
        
        logger.info(f"Starting to monitor subreddits: {self.subreddits}")
        
        while True:
            try:
                for subreddit_name in self.subreddits:
                    # Fetch new posts
                    self.fetch_new_posts(subreddit_name, limit=50)
                    
                    # Sleep between subreddits to respect rate limits
                    import time
                    time.sleep(2)
                
                # Sleep before next cycle
                import time
                time.sleep(300)  # Check every 5 minutes
                
            except KeyboardInterrupt:
                logger.info("Stopping Reddit stream")
                break
            except Exception as e:
                logger.error(f"Error in stream loop: {e}")
                import time
                time.sleep(600)  # Wait 10 minutes on error
    
    def close(self):
        """Close connections"""
        self.producer.close()
        logger.info("Reddit connector closed")


def main():
    """Main function to run Reddit connector"""
    # Load from environment variables
    client_id = os.getenv('REDDIT_CLIENT_ID')
    client_secret = os.getenv('REDDIT_CLIENT_SECRET')
    user_agent = os.getenv('REDDIT_USER_AGENT', 'SentimentEdgeAI/1.0')
    
    if not all([client_id, client_secret]):
        logger.error("Missing Reddit API credentials in environment variables")
        return
    
    # Initialize connector
    connector = RedditConnector(
        client_id=client_id,
        client_secret=client_secret,
        user_agent=user_agent
    )
    
    # Track popular tickers
    tickers = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'GOOGL', 'AMZN', 'META', 'AMD']
    
    try:
        connector.stream_subreddits(tickers)
    finally:
        connector.close()


if __name__ == "__main__":
    main()
