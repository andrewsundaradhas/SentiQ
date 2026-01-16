# SentimentEdge AI - Quick Start Guide

## Prerequisites

Before running the application, ensure you have:
- Python 3.9+ installed
- Node.js 18+ installed
- Docker Desktop (optional, for running services)

## Option 1: Quick Start (Mock Data)

### 1. Start Backend API

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python -m uvicorn api.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **Swagger UI**: http://localhost:8000/docs
- **API Base**: http://localhost:8000/api/v1

### 2. Start Frontend Dashboard

Open a new terminal:

```powershell
# Navigate to frontend directory
cd frontend\dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

The dashboard will be available at: http://localhost:3000

## Option 2: Full Stack with Docker

### 1. Start Infrastructure Services

```powershell
# From project root
docker-compose up -d
```

This starts:
- PostgreSQL (port 5432)
- TimescaleDB (port 5433)
- Redis (port 6379)
- Elasticsearch (port 9200)
- Kafka (port 9092)
- Prometheus (port 9090)
- Grafana (port 3001)

### 2. Start Backend & Frontend

Follow the same steps as Option 1 above.

## Testing the Application

### 1. Test Backend API

Open http://localhost:8000/docs in your browser and try:

- `GET /health` - Check API health
- `GET /api/v1/sentiment/AAPL` - Get sentiment for Apple
- `GET /api/v1/sentiment/market-overview` - Get market overview
- `GET /api/v1/alerts` - List alerts

### 2. Test Frontend Dashboard

1. Open http://localhost:3000
2. View the dashboard with market overview and watchlist
3. Click on any ticker (e.g., AAPL) to see detailed analysis
4. Navigate to Alerts page to view/manage alerts
5. Navigate to Portfolio page to see portfolio analysis

### 3. Test WebSocket Connection

Open browser console on the dashboard and check for:
```
WebSocket connected
```

The connection status indicator should show "Live" with a green dot.

## Troubleshooting

### Backend won't start
- Check if port 8000 is already in use
- Ensure Python virtual environment is activated
- Verify all dependencies are installed: `pip list`

### Frontend won't start
- Check if port 3000 is already in use
- Delete `node_modules` and run `npm install` again
- Clear npm cache: `npm cache clean --force`

### WebSocket not connecting
- Ensure backend is running on port 8000
- Check browser console for errors
- Verify proxy configuration in `vite.config.ts`

### Docker services won't start
- Ensure Docker Desktop is running
- Check available disk space
- Run `docker-compose down` and try again

## Next Steps

1. **Add Real Data Sources**: Configure API keys in `.env` file
2. **Deploy NLP Models**: Set up FinBERT model serving
3. **Enable Authentication**: Implement user authentication
4. **Production Deployment**: Deploy to AWS/GCP with Kubernetes

## Useful Commands

```powershell
# Backend
cd backend
python -m pytest tests/                    # Run tests
python -m black api/                       # Format code
python -m flake8 api/                      # Lint code

# Frontend
cd frontend\dashboard
npm run build                              # Build for production
npm run lint                               # Lint code
npm run preview                            # Preview production build

# Docker
docker-compose ps                          # Check service status
docker-compose logs -f                     # View logs
docker-compose down                        # Stop all services
docker-compose down -v                     # Stop and remove volumes
```

## Support

For issues or questions:
- Check the [Implementation Plan](../.gemini/antigravity/brain/af0dd91f-5ec9-468c-8028-24c16a4db590/implementation_plan.md)
- Review API documentation at http://localhost:8000/docs
- Check browser console for frontend errors
