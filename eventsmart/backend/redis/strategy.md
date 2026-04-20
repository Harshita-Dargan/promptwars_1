# Redis Strategy for EventSmart

Redis serves as the high-throughput, low-latency backbone of the EventSmart system. Because relational databases like PostgreSQL (even with PostGIS) cannot handle thousands of location updates per second efficiently, we use Redis for all transient, real-time data states and pub/sub capabilities.

## 1. Pub/Sub Channels

We will use Redis Pub/Sub to actively push events to the FastAPI WebSocket manager, which then broadcasts to connected clients (attendees, organizers, staff).

*   **`crowd_updates`**: Streams aggregate density updates. Whenever an edge or node's density changes significantly, the backend publishes the new weight.
*   **`alerts_emergency`**: Broadcasts critical alerts (e.g., node closing, dangerous density). Listeners should immediately trigger UI changes (modal popups, forced rerouting).
*   **`queue_times`**: Emits real-time changes to wait times for points of interest (Food, Restrooms, Gates).
*   **`staff_dispatch`**: Broadcasts targeted messages to staff devices indicating new tasks or automated assignments.

## 2. In-Memory Data Structures

We will use Redis to store ephemeral states that update frequently.

### `edge_weights:{edge_id}` -> (String/Float)
Stores the current dynamic weight of a path.
*   **Initialization:** Loaded from PostgreSQL `venue_edges.base_weight`.
*   **Updates:** The ingestion pipeline updates this value based on sensor data.
*   **Usage:** The routing engine queries these keys to calculate Live A* / Multi-path routes.
*   **TTL:** Optional. If sensors go offline, weighting might fallback to DB defaults.

### `node_density:{node_id}` -> (Sorted Set or Hash)
Stores the current occupancy or wait time at a node.
*   **Structure:** Hash map containing `{"occupancy": 150, "wait_time_sec": 300, "status": "open"}`.

### `user_locations` -> (Geospatial Set - `GEOADD`)
*While PostGIS is great for persistent spatial data, Redis `GEO` operations provide extreme speed for real-time tracking.*
*   **Key:** `venue:live_users`
*   **Members:** `user_id` mapped to Longitude/Latitude.
*   **Usage:** Fast radius queries (`GEORADIUS`) to notify users near a reported incident.

## 3. Rate Limiting & Caching
*   **`sensor_rate_limit:{sensor_id}`**: Prevents duplicate or spam updates from misconfigured sensors.
*   **`route_cache:{source_node}:{dest_node}`**: Caches shortest path results for a brief period (e.g., 5-10 seconds) so that the PostGIS engine/FastAPI algorithm isn't recalculating the exact same path for 1,000 attendees trying to go to the same exit.
