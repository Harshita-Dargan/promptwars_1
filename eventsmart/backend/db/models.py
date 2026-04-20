from sqlalchemy import Column, String, Integer, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from geoalchemy2 import Geometry
from backend.db.database import Base
from datetime import datetime
import uuid

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(100), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    role = Column(String(50), nullable=False, default="attendee")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class VenueNode(Base):
    __tablename__ = "venue_nodes"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    type = Column(String(50), nullable=False)
    capacity = Column(Integer, nullable=False, default=100)
    location = Column(Geometry('POINT', srid=4326), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class VenueEdge(Base):
    __tablename__ = "venue_edges"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    source_node_id = Column(UUID(as_uuid=True), ForeignKey("venue_nodes.id", ondelete="CASCADE"))
    target_node_id = Column(UUID(as_uuid=True), ForeignKey("venue_nodes.id", ondelete="CASCADE"))
    base_weight = Column(Float, nullable=False)
    capacity = Column(Integer, nullable=False, default=500)
    is_open = Column(Boolean, default=True)
    path = Column(Geometry('LINESTRING', srid=4326))
    created_at = Column(DateTime, default=datetime.utcnow)
