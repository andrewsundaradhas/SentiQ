# SentimentEdge AI

**Real-Time Market Sentiment Analysis Platform**

## Overview

SentimentEdge AI is a real-time market sentiment intelligence platform that aggregates and analyzes millions of data signals from social media, news, earnings calls, SEC filings, and alternative data sources. Using advanced NLP and machine learning, the platform detects sentiment shifts before they impact prices.

## Key Features

### MVP (Phase 1)
- **Data Ingestion Engine**: Real-time streaming from Twitter, Reddit, StockTwits, news sources, and SEC filings
- **NLP Sentiment Analysis**: FinBERT-based financial sentiment classification with 80%+ accuracy
- **Real-Time Dashboard**: Interactive heatmaps, ticker detail pages, and alert feeds
- **REST & WebSocket APIs**: Comprehensive API access with Python and JavaScript SDKs

### Advanced Features (Phase 2)
- **Predictive Analytics**: ML-based price impact prediction and backtesting
- **Alternative Data**: Web traffic, app downloads, and combined scoring
- **Earnings Call Analysis**: Real-time transcription and tone analysis
- **Influencer Scoring**: Credibility-based weighting and manipulation detection

### Enterprise Features (Phase 3)
- **Portfolio Analysis**: Portfolio-level sentiment aggregation and risk metrics
- **Custom Alerts**: Visual alert builder with webhook integrations
- **Collaboration**: Team features and social network
- **White-Label Solution**: Retail platform with mobile-first design

## Technology Stack

### Backend
- **Languages**: Python, Node.js
- **Frameworks**: FastAPI, Express.js
- **Message Queue**: Apache Kafka
- **Databases**: PostgreSQL, TimescaleDB, Redis, Elasticsearch
- **ML/NLP**: PyTorch, TensorFlow, Hugging Face Transformers
- **Cloud**: AWS (primary), Google Cloud (DR)

### Frontend
- **Framework**: React + TypeScript
- **Styling**: Tailwind CSS
- **Charts**: TradingView Lightweight Charts, D3.js
- **Real-time**: WebSocket

### Infrastructure
- **Orchestration**: Kubernetes (EKS)
- **CI/CD**: GitHub Actions, ArgoCD
- **Monitoring**: Prometheus, Grafana, ELK Stack
- **API Gateway**: Kong / AWS API Gateway

## Project Structure

```
market-sentiment-analysis/
├── backend/
│   ├── ingestion/          # Data ingestion services
│   ├── nlp/                # NLP and ML models
│   ├── api/                # REST API
│   ├── analytics/          # Analytics engine
│   └── alerts/             # Alert service
├── frontend/
│   ├── dashboard/          # Web dashboard
│   └── mobile/             # Mobile app
├── infrastructure/
│   ├── kubernetes/         # K8s manifests
│   ├── terraform/          # Infrastructure as code
│   └── docker/             # Dockerfiles
├── ml/
│   ├── models/             # ML model definitions
│   ├── training/           # Training scripts
│   └── data/               # Training data
├── sdk/
│   ├── python/             # Python SDK
│   └── javascript/         # JavaScript SDK
└── docs/
    ├── api/                # API documentation
    └── architecture/       # Architecture docs
```

## Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- Docker & Docker Compose
- Kubernetes cluster (for production)
- API keys for data sources (Twitter, Reddit, news APIs)

### Local Development Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd market-sentiment-analysis
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your API keys and configuration
```

3. **Start local services with Docker Compose**
```bash
docker-compose up -d
```

4. **Install backend dependencies**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

5. **Install frontend dependencies**
```bash
cd frontend/dashboard
npm install
```

6. **Run backend services**
```bash
cd backend
python -m uvicorn api.main:app --reload
```

7. **Run frontend**
```bash
cd frontend/dashboard
npm run dev
```

## Architecture

### High-Level Architecture
```
Client Layer (Web/Mobile/API Clients)
         ↓
API Gateway (Kong/AWS API Gateway)
         ↓
Microservices (Ingestion, NLP, Analytics, Alerts, User)
         ↓
Message Queue (Apache Kafka)
         ↓
Data Storage (PostgreSQL, TimescaleDB, Redis, Elasticsearch, S3)
```

### Data Flow
1. **Ingestion**: Connectors pull data from sources → Kafka `raw_data` topic
2. **Enrichment**: Extract entities, normalize timestamps → Kafka `enriched_data` topic
3. **NLP Processing**: Sentiment analysis → Kafka `sentiment_scores` topic
4. **Storage**: Store in TimescaleDB (time-series), Elasticsearch (search), Redis (cache)
5. **API**: Serve via REST/WebSocket to clients

## API Documentation

### REST Endpoints
```
GET  /api/v1/sentiment/{ticker}
GET  /api/v1/sentiment/{ticker}/history
GET  /api/v1/sentiment/market-overview
POST /api/v1/alerts/configure
```

### WebSocket Streams
```
WS /v1/stream/sentiment
WS /v1/stream/alerts
```

Full API documentation: [API Docs](docs/api/README.md)

## Performance Targets

- **Signal Velocity**: < 100ms from event to sentiment score
- **Prediction Accuracy**: 82%+ for 24-hour directional moves
- **API Latency**: < 100ms p95 for GET requests
- **Uptime**: 99.9% SLA
- **Throughput**: 1M+ API requests per minute

## Security & Compliance

- **Authentication**: OAuth 2.0, API keys with rotation
- **Encryption**: TLS 1.3 (transit), AES-256 (rest)
- **Compliance**: SOC 2 Type II, GDPR, CCPA, FINRA/SEC
- **Data Retention**: 90 days hot, 7 years cold archive

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and development process.

## License

[License Type] - See [LICENSE.md](LICENSE.md) for details

## Contact

- **Website**: [sentimentedge.ai](https://sentimentedge.ai)
- **Email**: support@sentimentedge.ai
- **Documentation**: [docs.sentimentedge.ai](https://docs.sentimentedge.ai)

## Roadmap

- **Q1 2026**: MVP launch with core sentiment analysis
- **Q2 2026**: Predictive analytics and alternative data integration
- **Q3 2026**: Enterprise features and white-label solution
- **Q4 2026**: Mobile app and retail platform expansion
