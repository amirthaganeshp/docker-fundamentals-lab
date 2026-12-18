# Docker Fundamentals Lab — Visual Reference & Hardened Container Playbook

Visually explained, segmented Docker & Compose guides paired with hardened Dockerfiles, multi-stage builds, healthcheck-ordered Compose stacks, and static policy audits (`hadolint` + `pytest`).

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/docker-fundamentals-lab/

---

## Segmented Curriculum (Visual `.md` Guides + Dockerfiles & Compose)

| Module | Topic Guides (`.md`) | Container Files |
|---|---|---|
| [`00_docker_commands_basics/`](00_docker_commands_basics/README.md) | [README](00_docker_commands_basics/README.md) · [01 Dockerfile/Image/Hub](00_docker_commands_basics/01_dockerfile_image_container_dockerhub.md) · [02 Lifecycle & Object CLI](00_docker_commands_basics/02_basic_container_lifecycle_commands.md) · [03 Exec/Ports/Volumes/Push](00_docker_commands_basics/03_debugging_ports_volumes_and_registry.md) | [Dockerfile.template](00_docker_commands_basics/Dockerfile.template), [.dockerignore](00_docker_commands_basics/.dockerignore) |
| [`01_single_container_app/`](01_single_container_app/README.md) | [01 Non-Root `USER`, Pinned Tags & `HEALTHCHECK`](01_single_container_app/01_dockerfile_hardening_and_healthcheck.md) | [Dockerfile](01_single_container_app/Dockerfile), [app.py](01_single_container_app/app.py), [.dockerignore](01_single_container_app/.dockerignore) |
| [`02_multistage_and_optimization/`](02_multistage_and_optimization/README.md) | [01 Layer Caching & Multi-Stage (`940 MB → 138 MB`)](02_multistage_and_optimization/01_layer_caching_and_multistage.md) | [Dockerfile.naive](02_multistage_and_optimization/Dockerfile.naive), [Dockerfile.optimized](02_multistage_and_optimization/Dockerfile.optimized) |
| [`03_compose_app_stack/`](03_compose_app_stack/README.md) | [01 Bridge DNS, Volumes & `service_healthy`](03_compose_app_stack/01_compose_networks_volumes_and_healthchecks.md) | [compose.yaml](03_compose_app_stack/compose.yaml), [.env.example](03_compose_app_stack/.env.example) |
| [`04_dockerfile_lint_and_audit/`](04_dockerfile_lint_and_audit/README.md) | [01 Static Policy Audit Checks & `hadolint`](04_dockerfile_lint_and_audit/01_static_policy_checks_and_hadolint.md) | [docker_audit.py](04_dockerfile_lint_and_audit/docker_audit.py) |

---

## Verification

```bash
uv sync
uv run ruff check .
uv run pytest -v
```
