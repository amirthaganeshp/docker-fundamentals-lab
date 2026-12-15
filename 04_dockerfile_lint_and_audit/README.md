# 04 · Automated Dockerfile & Compose Policy Auditing

Enforce container hygiene continuously in CI (non-root `USER`, pinned base tags, `.dockerignore` presence, and Compose `healthcheck` gates) via [`docker_audit.py`](docker_audit.py).

## Guides & Code
- **[01_static_policy_checks_and_hadolint.md](01_static_policy_checks_and_hadolint.md)** — Automated policy audit checks enforced before images ever build.
- Code & Tests: [docker_audit.py](docker_audit.py) · [test_docker_lab.py](../tests/test_docker_lab.py)
