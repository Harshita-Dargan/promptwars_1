from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List, Dict
import asyncio
from backend.services.redis_manager import redis_manager

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.pubsub_task = None

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        # Ensure the listener is running if this is the first connection
        if not self.pubsub_task:
            self.pubsub_task = asyncio.create_task(self.listen_to_redis())

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except RuntimeError:
                # Connection dropped mid-broadcast
                self.disconnect(connection)

    async def listen_to_redis(self):
        pubsub = await redis_manager.subscribe("crowd_updates")
        await redis_manager.subscribe("alerts_emergency")
        try:
            async for message in pubsub.listen():
                if message['type'] == 'message':
                    # message['data'] is expected to be a JSON string from Redis
                    await self.broadcast(message['data'])
        except Exception as e:
            print(f"Redis listener error: {e}")
            self.pubsub_task = None

manager = ConnectionManager()

@router.websocket("/ws/stream")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Could handle client-to-server WS msgs here (e.g. heartbeat)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
