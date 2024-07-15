# 00 · Docker Anatomy, Basics Commands & Dockerfile Template

Start here before `01_single_container_app`. This guide explains how Docker works under the hood, breaks down the anatomy of a `Dockerfile`, provides copy-ready `Dockerfile.template`, and includes a quick-reference CLI cheat sheet.

---

## 1. Anatomy of Docker & a `Dockerfile`

### Docker Architecture
```text
Docker CLI (docker build / run)
   │  REST API
   ▼
Docker Daemon (dockerd)
   ├── Images (read-only stacked layers built from a Dockerfile)
   ├── Containers (thin writable layer + isolated namespaces/cgroups on top of an image)
   ├── Volumes (persistent host-managed storage outside container lifecycle)
   └── Networks (bridge / host / overlay DNS-enabled virtual networks)
```

### Anatomy of a `Dockerfile`
```dockerfile
FROM python:3.12-slim          # 1. Pinned base image (never :latest)
ENV PYTHONUNBUFFERED=1         # 2. Runtime environment flags
RUN useradd --system appuser   # 3. Create non-root service account
WORKDIR /app                   # 4. Working directory inside container
COPY requirements.txt .        # 5. Copy deps first (maximizes layer cache)
RUN pip install --no-cache-dir -r requirements.txt
COPY --chown=appuser . .       # 6. Copy app source owned by non-root user
USER appuser                   # 7. Drop root privileges
EXPOSE 8080                    # 8. Document listening port
HEALTHCHECK CMD ...            # 9. Self-check endpoint for Docker/Compose
CMD ["python", "app.py"]       # 10. Default startup command (exec form)
```

*(Note: Place a `.dockerignore` alongside every `Dockerfile` to exclude `.git/`, `.venv/`, and `__pycache__/` from the build context.)*

---

## 2. Core Commands Reference

| Category | Command | Purpose |
|---|---|---|
| **Build** | `docker build -t web-api:1.0.0 .` | Build image from `.` |
| **Inspect** | `docker images` / `docker history web-api:1.0.0` | List images and layer sizes |
| **Run** | `docker run -d --name api -p 8080:8080 web-api:1.0.0` | Start detached container mapping host:container ports |
| **Debug** | `docker ps -a` / `docker logs -f api` / `docker exec -it api sh` | List containers, stream logs, open shell |
| **Health** | `docker inspect --format '{{.State.Health.Status}}' api` | Check container healthcheck state |
| **Cleanup** | `docker stop api && docker rm api` / `docker system prune -f` | Stop/remove container & prune unused objects |
| **Compose** | `docker compose up -d --build` / `docker compose down -v` | Start or tear down multi-container stack |

---

## 3. Copy-Ready Template & Local Check

- Starter template: [Dockerfile.template](Dockerfile.template) *(non-root `USER`, `.dockerignore`, pinned base image, `HEALTHCHECK`)*
- Verify all Dockerfiles & Compose files against policy locally:

```bash
uv run pytest -v
```
