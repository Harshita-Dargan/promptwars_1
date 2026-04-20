# EventSmart GCP Deployment Guide

This guide covers the exact commands required to provision our infrastructure on Google Cloud Platform (GCP).

## Prerequisites
1. Ensure `gcloud` CLI is installed and configured.
2. Ensure you have selected your target project:
   ```bash
   gcloud config set project promptwars1-493917
   ```
3. Enable necessary APIs:
   ```bash
   gcloud services enable run.googleapis.com sqladmin.googleapis.com redis.googleapis.com secretmanager.googleapis.com vpcaccess.googleapis.com
   ```

---

## 1. Map Network & Connectors

Cloud Run (Serverless) needs a way to securely interact with Memorystore (Redis) and Cloud SQL via private IP space.

```bash
# 1. Enable Private Google Access if not already present
gcloud compute networks subnets update default --region=us-central1 --enable-private-ip-google-access

# 2. Enable Service Networking API (Required for allocating private IPs for Google services)
gcloud services enable servicenetworking.googleapis.com

# 3. Create a global IP range allocation for private connections
gcloud compute addresses create google-managed-services-default --global --purpose=VPC_PEERING --prefix-length=16 --network=default

# 4. Connect the VPC peeling for the allocated range
gcloud services vpc-peerings connect --service=servicenetworking.googleapis.com --ranges=google-managed-services-default --network=default
```

---

## 2. Memorystore (Redis)
This holds our live crowd state and powers the WebSockets pub/sub.

```bash
gcloud redis instances create eventsmart-redis \
    --size=1 \
    --region=us-central1 \
    --network=default \
    --redis-version=redis_7_0
```
*Note the IP address outputted. You will need to map this to `REDIS_HOST`.*

---

## 3. Cloud SQL (PostgreSQL + PostGIS)
Holds our persistant mapping and incident data.

```bash
# Create the PostgreSQL instance
gcloud sql instances create eventsmart-db \
    --database-version=POSTGRES_15 \
    --cpu=1 --memory=4GB \
    --region=us-central1 \
    --network=default \
    --no-assign-ip

# Create the eventsmart database
gcloud sql databases create eventsmart --instance=eventsmart-db

# Set the password for the postgres user
gcloud sql users set-password postgres --instance=eventsmart-db --password=[SECURE_PASSWORD]
```

### Enable PostGIS
You MUST explicitly turn on the spatial extension inside your Cloud SQL instance:
```bash
# Connect to the instance
gcloud sql connect eventsmart-db --user=postgres

# Run inside the psql prompt:
eventsmart=> \c eventsmart
eventsmart=> CREATE EXTENSION IF NOT EXISTS postgis;
```

---

## 4. Secret Manager
Never hardcode passwords in the UI or backend source.

```bash
# Mapbox Token
echo -n "pk.your_mapbox_token" | gcloud secrets create mapbox-token --data-file=-
# DB Password
echo -n "[SECURE_PASSWORD]" | gcloud secrets create eventsmart-db-pass --data-file=-
# DB User
echo -n "postgres" | gcloud secrets create eventsmart-db-user --data-file=-
```

---

## 5. Deploy via GitHub Actions
We use Workload Identity Federation instead of downloading Service Account keys.

1. Configure identity pool.
2. Grant `roles/run.admin`, `roles/iam.serviceAccountUser`, and `roles/artifactregistry.writer` to your deployment service account.
3. Push to `main` branch. The `.github/workflows/deploy.yml` will trigger, build, and deploy to Cloud Run!

### WebSocket Session Affinity
FastAPI scales horizontally natively using the Redis Pub/Sub layer we built. However, for native WebSocket polling fallbacks, Cloud Run enables session affinity via flags. The provided Actions Workflow handles this.
