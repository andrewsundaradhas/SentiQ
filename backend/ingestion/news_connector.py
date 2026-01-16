"""
News API Connector
Fetches financial news from various sources via RSS and APIs
"""

import os
import json
import logging
import re
from typing import List, Set
from datetime import datetime
import feedparser
import requests
from kafka import KafkaProducer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class NewsConnector:
    """Connects to news sources and fetches articles to Kafka"""
    
    def __init__(
        self,
        news_api_key: str = None,
        kafka_bootstrap_servers: str = "localhost:9092",
        kafka_topic: str = "raw_data"
    ):
        self.news_api_key = news_api_key
        self.kafka_topic = kafka_topic
        
        # Initialize Kafka producer
        self.producer = KafkaProducer(
            bootstrap_servers=kafka_bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode('utf-8')
        )
        
        # RSS feeds to monitor
        self.rss_feeds = {
            'reuters_business': 'https://www.reutersagency.com/feed/?taxonomy=best-topics&post_type=best',
            'bloomberg': 'https://www.bloomberg.com/feed/podcast/etf-report.xml',
            'cnbc': 'https://www.cnbc.com/id/100003114/device/rss/rss.html',
            'marketwatch': 'https://www.marketwatch.com/rss/topstories',
            'seeking_alpha': 'https://seekingalpha.com/feed.xml',
        }
        
        # Ticker symbols to track
        self.tracked_tickers: Set[str] = set()
        
        logger.info("News connector initialized")
    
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
        
        # Also check for company names (simplified)
        company_ticker_map = {
            'APPLE': 'AAPL',
            'TESLA': 'TSLA',
            'NVIDIA': 'NVDA',
            'MICROSOFT': 'MSFT',
            'GOOGLE': 'GOOGL',
            'ALPHABET': 'GOOGL',
            'AMAZON': 'AMZN',
            'META': 'META',
            'FACEBOOK': 'META',
            'AMD': 'AMD',
        }
        
        text_upper = text.upper()
        for company, ticker in company_ticker_map.items():
            if company in text_upper and ticker in self.tracked_tickers:
                tickers.append(ticker)
        
        return list(set(tickers))
    
    def process_rss_entry(self, entry, source: str):
        """Process RSS feed entry and send to Kafka"""
        try:
            # Combine title and summary for analysis
            full_text = f"{entry.get('title', '')} {entry.get('summary', '')}"
            tickers = self.extract_tickers(full_text)
            
            # Only process if tickers found
            if not tickers:
                return
            
            # Parse published date
            published_at = entry.get('published_parsed')
            if published_at:
                published_at = datetime(*published_at[:6]).isoformat()
            else:
                published_at = datetime.utcnow().isoformat()
            
            data = {
                'source': f'news_{source}',
                'id': entry.get('id', entry.get('link', '')),
                'title': entry.get('title', ''),
                'text': entry.get('summary', ''),
                'url': entry.get('link', ''),
                'author': entry.get('author', 'Unknown'),
                'created_at': published_at,
                'tickers': tickers,
                'ingested_at': datetime.utcnow().isoformat()
            }
            
            self.producer.send(self.kafka_topic, value=data)
            logger.info(f"Sent news article from {source} with tickers {tickers}")
            
        except Exception as e:
            logger.error(f"Error processing RSS entry: {e}")
    
    def fetch_rss_feed(self, feed_name: str, feed_url: str):
        """Fetch and process RSS feed"""
        try:
            feed = feedparser.parse(feed_url)
            
            for entry in feed.entries:
                self.process_rss_entry(entry, feed_name)
            
            logger.info(f"Processed {len(feed.entries)} articles from {feed_name}")
            
        except Exception as e:
            logger.error(f"Error fetching RSS feed {feed_name}: {e}")
    
    def fetch_newsapi_articles(self, query: str):
        """Fetch articles from NewsAPI.org"""
        if not self.news_api_key:
            logger.warning("NewsAPI key not configured, skipping")
            return
        
        try:
            url = 'https://newsapi.org/v2/everything'
            params = {
                'q': query,
                'apiKey': self.news_api_key,
                'language': 'en',
                'sortBy': 'publishedAt',
                'pageSize': 100
            }
            
            response = requests.get(url, params=params)
            response.raise_for_status()
            
            articles = response.json().get('articles', [])
            
            for article in articles:
                full_text = f"{article.get('title', '')} {article.get('description', '')}"
                tickers = self.extract_tickers(full_text)
                
                if not tickers:
                    continue
                
                data = {
                    'source': f"news_{article.get('source', {}).get('name', 'unknown')}",
                    'id': article.get('url', ''),
                    'title': article.get('title', ''),
                    'text': article.get('description', ''),
                    'url': article.get('url', ''),
                    'author': article.get('author', 'Unknown'),
                    'created_at': article.get('publishedAt', datetime.utcnow().isoformat()),
                    'tickers': tickers,
                    'ingested_at': datetime.utcnow().isoformat()
                }
                
                self.producer.send(self.kafka_topic, value=data)
            
            logger.info(f"Processed {len(articles)} articles from NewsAPI for query: {query}")
            
        except Exception as e:
            logger.error(f"Error fetching from NewsAPI: {e}")
    
    def stream_news(self, tickers: List[str]):
        """Continuously monitor news sources"""
        self.add_tickers(tickers)
        
        logger.info(f"Starting to monitor news sources")
        
        while True:
            try:
                # Fetch from RSS feeds
                for feed_name, feed_url in self.rss_feeds.items():
                    self.fetch_rss_feed(feed_name, feed_url)
                    
                    # Sleep between feeds
                    import time
                    time.sleep(5)
                
                # Fetch from NewsAPI if configured
                if self.news_api_key:
                    for ticker in tickers:
                        self.fetch_newsapi_articles(ticker)
                        import time
                        time.sleep(2)
                
                # Sleep before next cycle
                import time
                time.sleep(600)  # Check every 10 minutes
                
            except KeyboardInterrupt:
                logger.info("Stopping news stream")
                break
            except Exception as e:
                logger.error(f"Error in stream loop: {e}")
                import time
                time.sleep(600)  # Wait 10 minutes on error
    
    def close(self):
        """Close connections"""
        self.producer.close()
        logger.info("News connector closed")


def main():
    """Main function to run News connector"""
    # Load from environment variables
    news_api_key = os.getenv('NEWS_API_KEY')
    
    # Initialize connector
    connector = NewsConnector(news_api_key=news_api_key)
    
    # Track popular tickers
    tickers = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'GOOGL', 'AMZN', 'META', 'AMD']
    
    try:
        connector.stream_news(tickers)
    finally:
        connector.close()


if __name__ == "__main__":
    main()
