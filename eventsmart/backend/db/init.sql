-- Init postgis extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL DEFAULT 'attendee', -- attendee, staff, organizer
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Venue Nodes Table
-- Represents key areas: Gates, Food, Restrooms, Intersections
CREATE TABLE venue_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- gate, food, restroom, intersection
    capacity INTEGER NOT NULL DEFAULT 100,
    -- SRID 4326 is standard GPS coordinates (WGS 84)
    location geometry(Point, 4326) NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create a spatial index for fast geographic queries
CREATE INDEX idx_venue_nodes_location ON venue_nodes USING GIST(location);

-- 3. Venue Edges Table
-- Represents paths between nodes
CREATE TABLE venue_edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_node_id UUID REFERENCES venue_nodes(id) ON DELETE CASCADE,
    target_node_id UUID REFERENCES venue_nodes(id) ON DELETE CASCADE,
    base_weight FLOAT NOT NULL, -- Static distance or expected time to walk
    capacity INTEGER NOT NULL DEFAULT 500, -- Maximum safe density/capacity
    is_open BOOLEAN DEFAULT true, -- Allows closing paths dynamically
    path geometry(LineString, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    -- Ensure paths are uniquely directional
    UNIQUE(source_node_id, target_node_id)
);

CREATE INDEX idx_venue_edges_path ON venue_edges USING GIST(path);

-- 4. Sensors Table
-- Represents devices streaming live data
CREATE TABLE sensors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL, -- camera, density_scanner, turnstile
    attached_node_id UUID REFERENCES venue_nodes(id) ON DELETE SET NULL,
    attached_edge_id UUID REFERENCES venue_edges(id) ON DELETE SET NULL,
    location geometry(Point, 4326) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    -- Only attach to a node OR an edge
    CHECK ((attached_node_id IS NOT NULL AND attached_edge_id IS NULL) OR 
           (attached_node_id IS NULL AND attached_edge_id IS NOT NULL) OR
           (attached_node_id IS NULL AND attached_edge_id IS NULL))
);

CREATE INDEX idx_sensors_location ON sensors USING GIST(location);

-- 5. Incidents Table
CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    severity VARCHAR(50) NOT NULL, -- low, medium, high, critical
    node_id UUID REFERENCES venue_nodes(id) ON DELETE SET NULL,
    edge_id UUID REFERENCES venue_edges(id) ON DELETE SET NULL,
    is_resolved BOOLEAN DEFAULT false,
    reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);
