"""
Kafka Consumer for Sentiment Processing
Consumes raw data from Kafka, analyzes sentiment, and produces enriched data
"""

import os
import json
import logging
from datetime import datetime
from kafka import KafkaConsumer, KafkaProducer
from sentiment_model import FinBERTModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SentimentProcessor:
    """Processes raw data from Kafka and adds sentiment analysis"""
    
    def __init__(
        self,
        kafka_bootstrap_servers: str = "localhost:9092",
        input_topic: str = "raw_data",
        output_topic: str = "sentiment_scores"
    ):
        self.input_topic = input_topic
        self.output_topic = output_topic
        
        # Initialize Kafka consumer
        self.consumer = KafkaConsumer(
            input_topic,
            bootstrap_servers=kafka_bootstrap_servers,
            value_deserializer=lambda m: json.loads(m.decode('utf-8')),
            group_id='sentiment_processor',
            auto_offset_reset='latest'
        )
        
        # Initialize Kafka producer
        self.producer = KafkaProducer(
            bootstrap_servers=kafka_bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode('utf-8')
        )
        
        # Initialize sentiment model
        logger.info("Loading FinBERT model...")
        self.model = FinBERTModel()
        
        logger.info("Sentiment processor initialized")
    
    def process_message(self, message):
        """Process a single message from Kafka"""
        try:
            data = message.value
            
            # Extract text for sentiment analysis
            text = data.get('text', '')
            if not text:
                logger.warning(f"No text found in message: {data.get('id')}")
                return
            
            # Analyze sentiment
            sentiment_result = self.model.analyze_financial_text(text)
            
            # Enrich data with sentiment
            enriched_data = {
                **data,
                'sentiment': {
                    'score': sentiment_result['score'],
                    'category': sentiment_result['sentiment_category'],
                    'confidence': sentiment_result['confidence'],
                    'probabilities': {
                        'negative': sentiment_result['negative'],
                        'neutral': sentiment_result['neutral'],
                        'positive': sentiment_result['positive']
                    }
                },
                'processed_at': datetime.utcnow().isoformat()
            }
            
            # Send to output topic
            self.producer.send(self.output_topic, value=enriched_data)
            
            logger.info(
                f"Processed {data.get('source')} message {data.get('id')} "
                f"with sentiment {sentiment_result['sentiment_category']} "
                f"(score: {sentiment_result['score']:.3f})"
            )
            
        except Exception as e:
            logger.error(f"Error processing message: {e}", exc_info=True)
    
    def run(self):
        """Start consuming and processing messages"""
        logger.info(f"Starting to consume from topic: {self.input_topic}")
        logger.info(f"Producing to topic: {self.output_topic}")
        
        try:
            for message in self.consumer:
                self.process_message(message)
        except KeyboardInterrupt:
            logger.info("Stopping sentiment processor")
        finally:
            self.close()
    
    def close(self):
        """Close connections"""
        self.consumer.close()
        self.producer.close()
        logger.info("Sentiment processor closed")


def main():
    """Main function to run sentiment processor"""
    processor = SentimentProcessor()
    processor.run()


if __name__ == "__main__":
    main()
