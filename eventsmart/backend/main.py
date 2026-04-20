from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from contextlib import asynccontextmanager

from backend.core.config import settings
from backend.services.redis_manager import redis_manager
from backend.api import websockets, ingestion
from backend.tasks.congestion import predict_congestion_loop

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Events
    print("Starting up EventSmart core...")
    
    # 1. Connect to Redis (Source of Truth for live state)
    await redis_manager.connect()
    
    # 2. Start Background Tasks
    # Kick off the congestion predictor in the background
    predictor_task = asyncio.create_task(predict_congestion_loop())
    
    yield
    
    # Shutdown Events
    print("Shutting down EventSmart core...")
    predictor_task.cancel()
    await redis_manager.disconnect()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS configuration for connecting the Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to actual frontend domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(websockets.router, tags=["Real-time Stream"])
app.include_router(ingestion.router, prefix=settings.API_V1_STR, tags=["Ingestion"])

@app.get("/")
def root():
    return {"message": "EventSmart Intelligence Engine is awake."}
