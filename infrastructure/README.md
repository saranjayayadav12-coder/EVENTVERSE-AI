# `infrastructure/`

Deployment, local environment, automation, and Infrastructure-as-Code assets.

- **`docker/`** — Container build specifications and local Compose backing services (`PostgreSQL + PostGIS + pgvector`, `Redis`, `NATS JetStream`).
- **`scripts/`** — Reproducible developer, verification, and operational automation scripts.
- **`terraform/`** — Cloud Infrastructure-as-Code (`AWS ap-south-1`, `ECS Fargate`, `RDS`, `ElastiCache`, `S3`, `Cognito`, networking, and IAM) (`ADR-015`).

No real secrets or `.tfvars` files may ever be committed here.
