# Data Ingestion & NLP Setup Guide

## Quick Start

### Prerequisites
1. **API Keys**: Obtain API keys for Twitter, Reddit, and NewsAPI
2. **Kafka Running**: Start Kafka via `docker-compose up -d`
3. **Python Environment**: Activate virtual environment

### Step 1: Configure API Keys

Edit `.env` file and add your API keys:

```bash
# Twitter API
TWITTER_API_KEY=your_api_key_here
TWITTER_API_SECRET=your_api_secret_here
TWITTER_BEARER_TOKEN=your_bearer_token_here

# Reddit API
REDDIT_CLIENT_ID=your_client_id_here
REDDIT_CLIENT_SECRET=your_client_secret_here

# News API (Optional)
NEWS_API_KEY=your_news_api_key_here
```

### Step 2: Install Dependencies

```powershell
cd backend
pip install -r requirements-ingestion.txt
```

This installs:
- `tweepy` - Twitter API client
- `praw` - Reddit API client
- `feedparser` - RSS feed parser
- `transformers` - HuggingFace transformers (FinBERT)
- `torch` - PyTorch for ML models
- `kafka-python` - Kafka client

### Step 3: Start Kafka

```powershell
docker-compose up -d zookeeper kafka
```

Verify Kafka is running:
```powershell
docker-compose ps
```

### Step 4: Test FinBERT Model

```powershell
python -m nlp.sentiment_model
```

**First Run**: Downloads FinBERT model (~500MB) from HuggingFace
**Expected Output**: Sentiment analysis results for test texts

### Step 5: Start Data Ingestion

**Option A: All Services at Once**
```powershell
.\start-ingestion.bat
```

**Option B: Individual Services**
```powershell
# Terminal 1 - Twitter
python -m ingestion.twitter_connector

# Terminal 2 - Reddit
python -m ingestion.reddit_connector

# Terminal 3 - News
python -m ingestion.news_connector

# Terminal 4 - Sentiment Processor
python -m nlp.sentiment_processor
```

### Step 6: Verify Data Flow

**Check Kafka Topics:**
```powershell
# List topics
docker exec -it sentimentedge-kafka kafka-topics --list --bootstrap-server localhost:9092

# View raw data
docker exec -it sentimentedge-kafka kafka-console-consumer --topic raw_data --bootstrap-server localhost:9092

# View sentiment scores
docker exec -it sentimentedge-kafka kafka-console-consumer --topic sentiment_scores --bootstrap-server localhost:9092
```

---

## How It Works

### Data Flow

```
Twitter/Reddit/News APIs
        ↓
[Data Connectors]
        ↓
Kafka Topic: raw_data
        ↓
[Sentiment Processor (FinBERT)]
        ↓
Kafka Topic: sentiment_scores
        ↓
[Database Consumer] → TimescaleDB
        ↓
[API Routes] → Frontend Dashboard
```

### Components

**1. Data Connectors**
- Monitor data sources (Twitter, Reddit, News)
- Extract ticker symbols from text
- Collect engagement metrics
- Publish to Kafka `raw_data` topic

**2. Sentiment Processor**
- Consumes from `raw_data` topic
- Analyzes text using FinBERT model
- Calculates sentiment score (-1 to +1)
- Publishes to `sentiment_scores` topic

**3. Database Consumer** (To be implemented)
- Consumes from `sentiment_scores` topic
- Aggregates sentiment by ticker
- Stores in TimescaleDB
- Provides data for API routes

---

## Monitored Sources

### Twitter
- Searches for tweets mentioning tracked tickers
- Collects: text, author, engagement (likes, retweets)
- Rate limit: 450 requests per 15 minutes

### Reddit
- Subreddits: r/wallstreetbets, r/stocks, r/investing, r/StockMarket
- Collects: posts, comments, upvotes, author
- Rate limit: 60 requests per minute

### News
- RSS Feeds: Reuters, Bloomberg, CNBC, MarketWatch
- NewsAPI: 100 requests per day (free tier)
- Collects: title, description, URL, publish date

---

## Tracked Tickers

Default tickers (configurable in each connector):
- AAPL (Apple)
- TSLA (Tesla)
- NVDA (NVIDIA)
- MSFT (Microsoft)
- GOOGL (Google/Alphabet)
- AMZN (Amazon)
- META (Meta/Facebook)
- AMD (AMD)

To add more tickers, edit the `tickers` list in each connector's `main()` function.

---

## FinBERT Model

**Model**: ProsusAI/finbert
**Type**: BERT fine-tuned on financial text
**Output**: 
- Sentiment category: positive, negative, neutral
- Confidence score: 0.0 to 1.0
- Sentiment score: -1.0 (bearish) to +1.0 (bullish)

**Performance**:
- GPU: ~1000 texts/second
- CPU: ~50 texts/second

**Memory**:
- Model size: ~500MB
- GPU memory: ~2GB
- CPU memory: ~1GB

---

## Troubleshooting

### "Module not found" errors
```powershell
pip install -r requirements-ingestion.txt
```

### Kafka connection refused
```powershell
# Start Kafka
docker-compose up -d kafka

# Check status
docker-compose ps
```

### Twitter API errors
- Verify API keys in `.env`
- Check API access level (need Elevated access)
- Monitor rate limits

### Reddit API errors
- Verify client ID and secret
- Check user agent format
- Respect rate limits (60 req/min)

### FinBERT download fails
```powershell
# Manual download
python -c "from transformers import AutoTokenizer, AutoModelForSequenceClassification; AutoTokenizer.from_pretrained('ProsusAI/finbert'); AutoModelForSequenceClassification.from_pretrained('ProsusAI/finbert')"
```

### Out of memory (GPU)
- Reduce batch size in `sentiment_processor.py`
- Use CPU: `export CUDA_VISIBLE_DEVICES=""`
- Close other GPU applications

---

## Performance Tips

### Optimize FinBERT
1. **Use GPU**: Install CUDA and PyTorch with CUDA support
2. **Batch Processing**: Process multiple texts at once
3. **Model Quantization**: Use INT8 quantization for faster inference

### Optimize Kafka
1. **Increase Partitions**: Better parallelization
2. **Tune Consumer Groups**: Multiple consumers for same topic
3. **Adjust Batch Size**: Balance latency vs throughput

### Optimize Data Connectors
1. **Adjust Polling Frequency**: Balance freshness vs API limits
2. **Filter Early**: Only process relevant content
3. **Cache Results**: Avoid duplicate processing

---

## Next Steps

1. **Implement Database Consumer**: Write sentiment scores to TimescaleDB
2. **Update API Routes**: Query real data instead of mock data
3. **Add More Sources**: StockTwits, Seeking Alpha, SEC filings
4. **Improve Filtering**: Spam detection, bot filtering
5. **Add Credibility Scoring**: Weight sentiment by source credibility
6. **Real-time Aggregation**: Live sentiment scores for dashboard

---

## API Key Setup Instructions

### Twitter API
1. Go to https://developer.twitter.com
2. Create a new app
3. Apply for Elevated access
4. Copy API Key, API Secret, Bearer Token

### Reddit API
1. Go to https://www.reddit.com/prefs/apps
2. Create a new app (script type)
3. Copy Client ID and Client Secret

### NewsAPI
1. Go to https://newsapi.org
2. Sign up for free account
3. Copy API key
4. Note: Free tier limited to 100 requests/day
