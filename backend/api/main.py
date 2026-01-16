"""
SentimentEdge AI - Main API Application
FastAPI application with WebSocket support for real-time sentiment analysis
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging

from api.routes import sentiment, alerts, analytics, portfolio
from api.websocket import ConnectionManager
from api.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# WebSocket connection manager
manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events"""
    # Startup
    logger.info("Starting SentimentEdge AI API...")
    logger.info(f"Environment: {settings.ENVIRONMENT}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    
    # Initialize services here (database connections, Kafka consumers, etc.)
    # await init_database()
    # await init_kafka_consumers()
    
    yield
    
    # Shutdown
    logger.info("Shutting down SentimentEdge AI API...")
    # Cleanup resources
    # await close_database()
    # await close_kafka_consumers()


# Create FastAPI app
app = FastAPI(
    title="SentimentEdge AI API",
    description="Real-Time Market Sentiment Analysis Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint for load balancers"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "environment": settings.ENVIRONMENT
    }


# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "name": "SentimentEdge AI API",
        "version": "1.0.0",
        "description": "Real-Time Market Sentiment Analysis Platform",
        "docs": "/docs",
        "health": "/health"
    }


# WebSocket endpoint for real-time updates
@app.websocket("/ws/sentiment")
async def websocket_sentiment(websocket: WebSocket):
    """WebSocket endpoint for real-time sentiment updates"""
    await manager.connect(websocket)
    try:
        while True:
            # Receive messages from client (e.g., subscribe to tickers)
            data = await websocket.receive_json()
            
            # Handle subscription requests
            if data.get("action") == "subscribe":
                tickers = data.get("tickers", [])
                logger.info(f"Client subscribed to tickers: {tickers}")
                # Store subscription preferences
                # In production, this would be stored in Redis
                
            # Echo for testing
            await websocket.send_json({
                "type": "acknowledgment",
                "message": f"Subscribed to {data.get('tickers', [])}"
            })
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logger.info("Client disconnected from WebSocket")


# Include routers
app.include_router(sentiment.router, prefix="/api/v1", tags=["Sentiment"])
app.include_router(alerts.router, prefix="/api/v1", tags=["Alerts"])
app.include_router(analytics.router, prefix="/api/v1", tags=["Analytics"])
app.include_router(portfolio.router, prefix="/api/v1", tags=["Portfolio"])


# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": str(exc) if settings.DEBUG else "An error occurred"
        }
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
        log_level="info"
    )
