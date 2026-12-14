# Docker Fundamentals Lab

Practical containerization lab covering single-container hardening, multi-stage build optimization, multi-service `docker compose` stacks, automated Dockerfile/Compose policy audits, and GitHub Actions `hadolint` + `docker build` CI.

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/docker-fundamentals-lab/

## Modules

| Module | Files | Focus |
|---|---|---|
| `00_docker_commands_basics` | [README.md](00_docker_commands_basics/README.md), [Dockerfile.template](00_docker_commands_basics/Dockerfile.template) | Docker architecture anatomy, `Dockerfile` structure, copy-ready template & CLI cheat sheet |
| `01_single_container_app` | [app.py](01_single_container_app/app.py), [Dockerfile](01_single_container_app/Dockerfile), [.dockerignore](01_single_container_app/.dockerignore) | Minimal HTTP service, non-root `USER`, pinned base image, `HEALTHCHECK` |
| `02_multistage_and_optimization` | [Dockerfile.optimized](02_multistage_and_optimization/Dockerfile.optimized), [Dockerfile.naive](02_multistage_and_optimization/Dockerfile.naive), [README.md](02_multistage_and_optimization/README.md) | Layer cache ordering and multi-stage wheel/runtime separation |
| `03_compose_app_stack` | [compose.yaml](03_compose_app_stack/compose.yaml), [.env.example](03_compose_app_stack/.env.example) | API + Postgres 16 + Redis 7 with `service_healthy` deps, named volumes, bridge network |
| `04_dockerfile_lint_and_audit` | [docker_audit.py](04_dockerfile_lint_and_audit/docker_audit.py) | Static policy checker for non-root users, pinned tags, `.dockerignore`, and Compose healthchecks |

## Verification

```bash
uv sync
uv run ruff check .
uv run pytest -v
```
