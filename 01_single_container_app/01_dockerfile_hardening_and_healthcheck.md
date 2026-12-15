# 01.1 · Container Hardening, Non-Root `USER` & `HEALTHCHECK`

## What They Mean & Why We Need Them
Default Dockerfiles run processes inside the container as **`UID 0` (root)** and pull mutable `:latest` tags. Adding three simple directives turns an insecure container into a production-ready artifact:

```text
Dockerfile Best Practices ([Dockerfile](Dockerfile))
├── FROM python:3.12.7-slim-bookworm  ◀── Pinned tag (never :latest — reproducible!)
├── .dockerignore                     ◀── Excludes .git/, .venv/, __pycache__/ (fast + no secret leaks!)
├── USER appuser                      ◀── Non-root runtime UID (blocks container breakout privileges)
├── HEALTHCHECK --interval=15s ...    ◀── Lets Compose/K8s know app is actually serving HTTP 200!
└── CMD ["python", "app.py"]          ◀── JSON exec form receives SIGTERM directly (not wrapped in /bin/sh!)
```

| Mistake | Security / Ops Risk | Clean Fix in `Dockerfile` |
|---|---|---|
| `FROM python:latest` | Tomorrow's push silently pulls breaking Python 3.14 | Pin exact patch version (`python:3.12-slim`) |
| No `USER` directive | App runs as `root` inside kernel namespaces | Create `useradd` / `adduser` + `USER appuser` |
| `CMD python app.py` (shell form) | `PID 1` is `/bin/sh`, ignoring `SIGTERM` during `docker stop`! | Use JSON exec array: `CMD ["python", "app.py"]` |
| Missing `.dockerignore` | Copies `.git/` and local `.env` secrets into image layers! | Ignore `.git`, `.venv`, `.env`, `__pycache__` |
