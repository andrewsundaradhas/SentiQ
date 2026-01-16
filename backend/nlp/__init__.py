"""
Package initialization for NLP module
"""

from .sentiment_model import FinBERTModel
from .sentiment_processor import SentimentProcessor

__all__ = ['FinBERTModel', 'SentimentProcessor']
