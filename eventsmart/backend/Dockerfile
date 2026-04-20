# 1. Builder Stage
FROM python:3.11-slim as builder

# Install system dependencies necessary for psycopg3 and GeoAlchemy2/PostGIS interactions
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# 2. Production Stage
FROM python:3.11-slim

# Install runtime spatial libraries
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy site-packages from builder
COPY --from=builder /root/.local /root/.local

# Ensure local bin is on path
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONPATH=/app

# Copy application source
COPY . /app/backend

# Run FastAPI strictly configured for production WebSockets globally
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8080", "--workers", "1", "--ws", "websockets", "--forwarded-allow-ips", "*"]
