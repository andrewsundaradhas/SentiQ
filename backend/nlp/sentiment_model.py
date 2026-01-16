"""
FinBERT Sentiment Model
Financial sentiment analysis using FinBERT
"""

import logging
from typing import List, Dict
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import numpy as np

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class FinBERTModel:
    """FinBERT model for financial sentiment analysis"""
    
    def __init__(self, model_name: str = "ProsusAI/finbert"):
        """
        Initialize FinBERT model
        
        Args:
            model_name: HuggingFace model name (default: ProsusAI/finbert)
        """
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        logger.info(f"Using device: {self.device}")
        
        # Load tokenizer and model
        logger.info(f"Loading model: {model_name}")
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(model_name)
        self.model.to(self.device)
        self.model.eval()
        
        # Label mapping
        self.labels = ['negative', 'neutral', 'positive']
        
        logger.info("FinBERT model loaded successfully")
    
    def predict(self, text: str) -> Dict[str, float]:
        """
        Predict sentiment for a single text
        
        Args:
            text: Input text
            
        Returns:
            Dictionary with sentiment scores
        """
        # Tokenize
        inputs = self.tokenizer(
            text,
            return_tensors="pt",
            truncation=True,
            max_length=512,
            padding=True
        )
        inputs = {k: v.to(self.device) for k, v in inputs.items()}
        
        # Predict
        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probabilities = torch.nn.functional.softmax(logits, dim=-1)
        
        # Convert to numpy
        probs = probabilities.cpu().numpy()[0]
        
        # Create result dictionary
        result = {
            'negative': float(probs[0]),
            'neutral': float(probs[1]),
            'positive': float(probs[2]),
            'sentiment': self.labels[np.argmax(probs)],
            'confidence': float(np.max(probs))
        }
        
        # Calculate sentiment score (-1 to +1)
        result['score'] = float(probs[2] - probs[0])
        
        return result
    
    def predict_batch(self, texts: List[str], batch_size: int = 32) -> List[Dict[str, float]]:
        """
        Predict sentiment for multiple texts
        
        Args:
            texts: List of input texts
            batch_size: Batch size for processing
            
        Returns:
            List of sentiment dictionaries
        """
        results = []
        
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i + batch_size]
            
            # Tokenize batch
            inputs = self.tokenizer(
                batch_texts,
                return_tensors="pt",
                truncation=True,
                max_length=512,
                padding=True
            )
            inputs = {k: v.to(self.device) for k, v in inputs.items()}
            
            # Predict
            with torch.no_grad():
                outputs = self.model(**inputs)
                logits = outputs.logits
                probabilities = torch.nn.functional.softmax(logits, dim=-1)
            
            # Convert to numpy
            probs = probabilities.cpu().numpy()
            
            # Process each result
            for prob in probs:
                result = {
                    'negative': float(prob[0]),
                    'neutral': float(prob[1]),
                    'positive': float(prob[2]),
                    'sentiment': self.labels[np.argmax(prob)],
                    'confidence': float(np.max(prob)),
                    'score': float(prob[2] - prob[0])
                }
                results.append(result)
        
        return results
    
    def analyze_financial_text(self, text: str) -> Dict:
        """
        Comprehensive analysis of financial text
        
        Args:
            text: Input text
            
        Returns:
            Detailed analysis dictionary
        """
        # Get base prediction
        prediction = self.predict(text)
        
        # Determine sentiment category
        score = prediction['score']
        if score > 0.2:
            sentiment_category = 'bullish'
        elif score < -0.2:
            sentiment_category = 'bearish'
        else:
            sentiment_category = 'neutral'
        
        # Enhanced result
        result = {
            **prediction,
            'sentiment_category': sentiment_category,
            'text_length': len(text),
            'model': 'finbert'
        }
        
        return result


def main():
    """Test the FinBERT model"""
    # Initialize model
    model = FinBERTModel()
    
    # Test texts
    test_texts = [
        "Apple reported strong earnings, beating analyst expectations.",
        "Tesla stock plummets amid production concerns.",
        "The market remained relatively stable today.",
        "NVIDIA's new AI chips are revolutionary, stock soaring!",
        "Disappointing guidance from Microsoft leads to sell-off."
    ]
    
    print("\n" + "="*80)
    print("FinBERT Sentiment Analysis Test")
    print("="*80 + "\n")
    
    # Single predictions
    for text in test_texts:
        result = model.analyze_financial_text(text)
        print(f"Text: {text}")
        print(f"Sentiment: {result['sentiment_category'].upper()}")
        print(f"Score: {result['score']:.3f}")
        print(f"Confidence: {result['confidence']:.3f}")
        print(f"Probabilities: Neg={result['negative']:.3f}, "
              f"Neu={result['neutral']:.3f}, Pos={result['positive']:.3f}")
        print("-" * 80)
    
    # Batch prediction
    print("\nBatch Prediction Test:")
    batch_results = model.predict_batch(test_texts)
    for text, result in zip(test_texts, batch_results):
        print(f"{text[:50]:50s} | Score: {result['score']:+.3f} | {result['sentiment'].upper()}")


if __name__ == "__main__":
    main()
