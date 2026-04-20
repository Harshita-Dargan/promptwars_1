import asyncio
from backend.services.redis_manager import redis_manager

async def predict_congestion_loop():
    """
    Background worker that recalculates predicted congestion for all venues.
    In a real system, this might query an ML model or use historical averages.
    Runs every 60 seconds.
    """
    await asyncio.sleep(5) # Delay start to let things boot
    
    while True:
        try:
            # 1. Fetch current live densities
            current_densities = await redis_manager.get_edge_densities()
            
            for edge_id, current_density in current_densities.items():
                # 2. Simple Mock Prediction Logic: 
                # If current density is high, predict it will get worse before it gets better,
                # thereby actively diverging the routing algorithm BEFORE the bottleneck peaks.
                
                predicted = 0.0
                if current_density > 50:
                    predicted = current_density * 1.5
                elif current_density > 20:
                    predicted = current_density * 1.2
                else:
                    predicted = current_density
                    
                # 3. Store in redis for the routing engine to use
                await redis_manager.set_predicted_density(edge_id, predicted)
                
            # Log output to console for tracking
            if current_densities:
                print(f"[Congestion Predictor] Updated predictions for {len(current_densities)} edges.")
                
        except Exception as e:
            print(f"[Congestion Predictor] Error in background loop: {e}")
            
        await asyncio.sleep(60)
