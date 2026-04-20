import heapq
import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.db.models import VenueEdge, VenueNode
from backend.services.redis_manager import redis_manager
from uuid import UUID

class RoutingEngine:
    # Configurable Weighting Coefficients
    ALPHA = float(os.getenv("ROUTING_ALPHA", "1.0"))  # Distance Weight
    BETA = float(os.getenv("ROUTING_BETA", "1.5"))    # Current Density Weight
    GAMMA = float(os.getenv("ROUTING_GAMMA", "1.2"))  # Predicted Density Weight

    def __init__(self):
        # Local graph cache for fast traversal
        self.graph = {}
        
    async def load_graph_from_db(self, db: AsyncSession):
        """Loads static nodes and edges from PostgreSQL into memory for routing."""
        result = await db.execute(select(VenueEdge))
        edges = result.scalars().all()
        
        self.graph = {}
        for edge in edges:
            source = str(edge.source_node_id)
            target = str(edge.target_node_id)
            if source not in self.graph:
                self.graph[source] = []
            
            # Allow bidirectional paths for now unless otherwise specified
            self.graph[source].append({
                "target": target,
                "edge_id": str(edge.id),
                "base_weight": edge.base_weight,
                "capacity": float(edge.capacity) if edge.capacity else 500.0
            })

    async def calculate_route(self, source_id: str, target_id: str):
        """
        Dijkstra's Algorithm dynamically normalized by Capacity Ratios.
        Weight = (Distance * ALPHA) + (Distance * (Current Ratio * BETA)) + (Distance * (Predicted Ratio * GAMMA))
        """
        if source_id not in self.graph:
            return None
            
        # Fetch LIVE dynamic weights from Redis
        current_densities = await redis_manager.get_edge_densities()
        predicted_densities = await redis_manager.get_predicted_densities()

        # Queue items: (total_cost, current_node, path_nodes_list, cost_breakdown_dict)
        initial_breakdown = {
            "distance_cost": 0.0,
            "current_density_penalty": 0.0,
            "predicted_density_penalty": 0.0
        }
        queue = [(0.0, source_id, [], initial_breakdown)]
        seen = set()
        
        while queue:
            cost, current_node, path, breakdown = heapq.heappop(queue)
            
            if current_node in seen:
                continue
                
            seen.add(current_node)
            path = path + [current_node]
            
            if current_node == target_id:
                return {
                    "path": path,
                    "total_cost": round(cost, 2),
                    "cost_breakdown": {
                        "distance_cost": round(breakdown["distance_cost"], 2),
                        "current_density_penalty": round(breakdown["current_density_penalty"], 2),
                        "predicted_density_penalty": round(breakdown["predicted_density_penalty"], 2)
                    }
                }
                
            for neighbor in self.graph.get(current_node, []):
                target = neighbor["target"]
                edge_id = neighbor["edge_id"]
                
                # Fetch base parameters
                distance = neighbor["base_weight"]
                capacity = neighbor["capacity"]
                
                # Fetch raw densities from Redis (assume they represent raw person counts)
                current_people = current_densities.get(edge_id, 0.0)
                predicted_people = predicted_densities.get(edge_id, 0.0)
                
                # Normalize values to a ratio (0.0 to 1.0+)
                current_ratio = current_people / capacity
                predicted_ratio = predicted_people / capacity
                
                # Calculate normalized cost components
                step_distance_cost = distance * self.ALPHA
                step_current_penalty = distance * (current_ratio * self.BETA)
                step_predicted_penalty = distance * (predicted_ratio * self.GAMMA)
                
                step_total_cost = step_distance_cost + step_current_penalty + step_predicted_penalty
                
                # Update accumulated breakdown
                new_breakdown = {
                    "distance_cost": breakdown["distance_cost"] + step_distance_cost,
                    "current_density_penalty": breakdown["current_density_penalty"] + step_current_penalty,
                    "predicted_density_penalty": breakdown["predicted_density_penalty"] + step_predicted_penalty
                }
                
                if target not in seen:
                    heapq.heappush(queue, (cost + step_total_cost, target, path, new_breakdown))
                    
        return None

routing_engine = RoutingEngine()
