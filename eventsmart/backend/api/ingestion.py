from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from backend.services.redis_manager import redis_manager

router = APIRouter()

# Schemas
class SensorPing(BaseModel):
    sensor_id: str
    edge_id: str = None
    node_id: str = None
    density: float = 0.0
    count_delta: int = 0  # +1 for someone entering, -1 exiting

class IncidentReport(BaseModel):
    reporter_id: str
    node_id: str = None
    edge_id: str = None
    severity: str

@router.post("/sensors/ping")
async def ingest_sensor_ping(ping: SensorPing, background_tasks: BackgroundTasks):
    """ High-throughput endpoint. Instantly writes to Redis for real-time state. """
    
    if ping.edge_id:
        # A camera on an edge detected a change in density
        await redis_manager.set_edge_density(ping.edge_id, ping.density)
        
    if ping.node_id and ping.count_delta != 0:
        # A turnstile or gate sensor detected a change in occupancy
        await redis_manager.update_node_occupancy(ping.node_id, ping.count_delta)
    
    # Normally we would add a background task to eventually persist this to PostgreSQL
    # background_tasks.add_task(persist_to_db, ping)

    return {"status": "ok"}

@router.post("/incidents")
async def report_incident(report: IncidentReport):
    import json
    # Ingest emergency/bottleneck and immediately alert
    # Calculate penalty or logic to apply to edges
    alert_payload = {
        "type": "incident",
        "severity": report.severity,
        "node_id": report.node_id,
        "edge_id": report.edge_id
    }
    await redis_manager.publish("alerts_emergency", json.dumps(alert_payload))
    return {"status": "alert_broadcasted"}
