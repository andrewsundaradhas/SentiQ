"""
WebSocket connection manager for real-time updates
"""

from fastapi import WebSocket
from typing import List, Dict, Set
import json
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections and broadcasts"""
    
    def __init__(self):
        # Active connections
        self.active_connections: List[WebSocket] = []
        
        # Ticker subscriptions: {ticker: set of websockets}
        self.subscriptions: Dict[str, Set[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket):
        """Accept and store new WebSocket connection"""
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"New WebSocket connection. Total: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        """Remove WebSocket connection and clean up subscriptions"""
        self.active_connections.remove(websocket)
        
        # Remove from all subscriptions
        for ticker in list(self.subscriptions.keys()):
            if websocket in self.subscriptions[ticker]:
                self.subscriptions[ticker].remove(websocket)
                if not self.subscriptions[ticker]:
                    del self.subscriptions[ticker]
        
        logger.info(f"WebSocket disconnected. Total: {len(self.active_connections)}")
    
    def subscribe(self, websocket: WebSocket, ticker: str):
        """Subscribe a WebSocket to a specific ticker"""
        if ticker not in self.subscriptions:
            self.subscriptions[ticker] = set()
        self.subscriptions[ticker].add(websocket)
        logger.info(f"WebSocket subscribed to {ticker}")
    
    def unsubscribe(self, websocket: WebSocket, ticker: str):
        """Unsubscribe a WebSocket from a specific ticker"""
        if ticker in self.subscriptions and websocket in self.subscriptions[ticker]:
            self.subscriptions[ticker].remove(websocket)
            if not self.subscriptions[ticker]:
                del self.subscriptions[ticker]
            logger.info(f"WebSocket unsubscribed from {ticker}")
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        """Send message to specific WebSocket"""
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"Error sending message to WebSocket: {e}")
    
    async def broadcast(self, message: dict):
        """Broadcast message to all connected WebSockets"""
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to WebSocket: {e}")
                disconnected.append(connection)
        
        # Clean up disconnected WebSockets
        for connection in disconnected:
            self.disconnect(connection)
    
    async def broadcast_to_ticker(self, ticker: str, message: dict):
        """Broadcast message to all WebSockets subscribed to a ticker"""
        if ticker not in self.subscriptions:
            return
        
        disconnected = []
        for websocket in self.subscriptions[ticker]:
            try:
                await websocket.send_json(message)
            except Exception as e:
                logger.error(f"Error sending to subscriber: {e}")
                disconnected.append(websocket)
        
        # Clean up disconnected WebSockets
        for websocket in disconnected:
            self.disconnect(websocket)
    
    async def send_sentiment_update(self, ticker: str, sentiment_data: dict):
        """Send sentiment update to subscribed clients"""
        message = {
            "type": "sentiment_update",
            "ticker": ticker,
            "data": sentiment_data,
            "timestamp": sentiment_data.get("timestamp")
        }
        await self.broadcast_to_ticker(ticker, message)
    
    async def send_alert(self, alert_data: dict, user_websockets: List[WebSocket] = None):
        """Send alert to specific users or broadcast"""
        message = {
            "type": "alert",
            "data": alert_data,
            "timestamp": alert_data.get("timestamp")
        }
        
        if user_websockets:
            for websocket in user_websockets:
                await self.send_personal_message(message, websocket)
        else:
            await self.broadcast(message)
