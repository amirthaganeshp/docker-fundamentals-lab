# 04.1 · Static Dockerfile Policy Checks & `hadolint`

## What It Means & Why We Need It
Waiting for a slow 5-minute image build or security scan to reject an unpinned `:latest` tag wastes CI time. Checking Dockerfile AST/directives in `<100ms` via Python + `hadolint` fails unsafe patterns right in pull requests!

---

## 1. Visual CI Policy Pipeline (`docker_audit.py`)

```text
Dockerfile + compose.yaml ─▶ docker_audit.py:
  ✓ Pinned base image tag (no :latest)
  ✓ Non-root USER present in final stage
  ✓ HEALTHCHECK instruction configured
  ✓ .dockerignore excludes .git / .env / .venv
  ✓ Compose depends_on uses condition: service_healthy
```
