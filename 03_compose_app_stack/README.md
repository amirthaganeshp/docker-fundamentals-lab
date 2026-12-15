# 03 · Multi-Container Stacks with `docker compose` (`compose.yaml`)

Orchestrate API, Postgres 16, and Redis 7 locally using healthcheck-ordered startup, named persistent volumes, and isolated bridge DNS networking.

## Guides & Stack Files
- **[01_compose_networks_volumes_and_healthchecks.md](01_compose_networks_volumes_and_healthchecks.md)** — Why `depends_on: condition: service_healthy` prevents crash loops, and named volumes vs bind mounts.
- Stack: [compose.yaml](compose.yaml) · [.env.example](.env.example) · [api/Dockerfile](api/Dockerfile)
