import redis.asyncio as redis
from backend.core.config import settings
import json

class RedisManager:
    def __init__(self):
        self.redis_client = None

    async def connect(self):
        self.redis_client = redis.from_url(settings.REDIS_URL, encoding="utf-8", decode_responses=True)

    async def disconnect(self):
        if self.redis_client:
            await self.redis_client.close()

    async def set_edge_density(self, edge_id: str, density: float):
        """Store Current Density Penalty mapped to edge."""
        await self.redis_client.set(f"edge_weight:density:{edge_id}", density)
        
    async def get_edge_densities(self):
        """Retrieve all active dynamic penalties. Fast fetch for routing engine."""
        keys = await self.redis_client.keys("edge_weight:density:*")
        if not keys:
            return {}
        values = await self.redis_client.mget(keys)
        # Returns mapping of edge_id to density penalty
        return {key.split(":")[-1]: float(val) for key, val in zip(keys, values) if val is not None}

    async def set_predicted_density(self, edge_id: str, predicted_density: float):
        """Store Predicted Density from background tasks."""
        await self.redis_client.set(f"edge_weight:predicted:{edge_id}", predicted_density)
        
    async def get_predicted_densities(self):
        keys = await self.redis_client.keys("edge_weight:predicted:*")
        if not keys:
            return {}
        values = await self.redis_client.mget(keys)
        return {key.split(":")[-1]: float(val) for key, val in zip(keys, values) if val is not None}

    async def get_node_density(self, node_id: str) -> dict:
        data = await self.redis_client.hgetall(f"node_density:{node_id}")
        return data if data else {"occupancy": 0, "status": "open"}

    async def update_node_occupancy(self, node_id: str, delta: int):
        current_occ = await self.redis_client.hincrby(f"node_density:{node_id}", "occupancy", delta)
        # Publish update to pubsub so websocket clients receive live changes immediately
        await self.publish("crowd_updates", json.dumps({"type": "node_update", "node_id": node_id, "occupancy": current_occ}))
        return current_occ

    async def publish(self, channel: str, message: str):
        await self.redis_client.publish(channel, message)
        
    async def subscribe(self, channel: str):
        pubsub = self.redis_client.pubsub()
        await pubsub.subscribe(channel)
        return pubsub

redis_manager = RedisManager()
