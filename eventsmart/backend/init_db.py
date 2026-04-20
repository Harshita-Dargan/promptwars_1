import asyncio
from core.config import settings
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text

async def init_postgis():
    print(f"Connecting to {settings.POSTGRES_SERVER}...")
    engine = create_async_engine(settings.ASYNC_DATABASE_URI)
    try:
        async with engine.begin() as conn:
            # We must enable postgis so the backend routing works
            await conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))
            print("PostGIS perfectly initialized!")
    except Exception as e:
        print(f"Failed to init PostGIS: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(init_postgis())
