# 03.1 · Compose Networks, Named Volumes & `service_healthy`

## What They Mean & Why We Need Them
Containers lose everything written inside their writable layer when deleted, and plain `depends_on: [postgres]` only waits for the container to *start*—NOT for Postgres to accept SQL connections! Defining **`healthcheck` + `condition: service_healthy`** stops API boot crash loops cleanly.

---

## 1. Visual Compose Topology & Startup Sequence ([`compose.yaml`](compose.yaml))

```mermaid
flowchart LR
  PG["postgres:16 (pg_isready)"] -- "service_healthy" --> API["api:8000 (Python)"]
  RD["redis:7 (redis-cli ping)"] -- "service_healthy" --> API
  PG --- Vol[("Named Volume: pgdata")]
```

| Storage / Network Concept | How Compose Handles It | When to Use |
|---|---|---|
| **Named Volume (`pgdata`)** | Managed safely by Docker outside container lifecycle | Databases (`postgres`, `redis`) persisting across `compose down` (kept unless `-v`!) |
| **Bind Mount (`./src:/app`)** | Maps host folder directly into container | Live hot-reload local development |
| **Bridge Network DNS** | Compose gives every service a hostname (`postgres:5432`) | Zero hardcoded IPs across microservices |
