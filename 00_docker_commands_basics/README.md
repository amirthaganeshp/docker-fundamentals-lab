# Docker Commands Basics

Quick-reference guide to everyday Docker CLI and Docker Compose commands.

## 1. Images & Builds

| Command | Example | Purpose |
|---|---|---|
| `docker build` | `docker build -t web-api:1.0.0 .` | Build image from `Dockerfile` in `.` |
| `docker build -f` | `docker build -f Dockerfile.optimized -t app:opt .` | Build using a specific Dockerfile |
| `docker images` | `docker images` | List locally cached images and sizes |
| `docker pull` | `docker pull python:3.12-slim` | Pull an image from a registry |
| `docker tag` | `docker tag web-api:1.0.0 ghcr.io/user/web-api:1.0.0` | Tag an image for pushing |
| `docker push` | `docker push ghcr.io/user/web-api:1.0.0` | Push tagged image to a registry |
| `docker history` | `docker history --no-trunc web-api:1.0.0` | Inspect layer sizes and commands |

## 2. Containers & Debugging

| Command | Example | Purpose |
|---|---|---|
| `docker run` | `docker run -d --name api -p 8080:8080 web-api:1.0.0` | Run container detached with port mapping |
| `docker run --rm` | `docker run --rm -it python:3.12-slim bash` | Ephemeral interactive shell |
| `docker ps` | `docker ps -a` | List running (`-a` includes stopped) containers |
| `docker logs` | `docker logs -f --tail 100 api` | Stream last 100 log lines |
| `docker exec` | `docker exec -it api sh` | Open interactive shell inside running container |
| `docker inspect` | `docker inspect --format '{{.State.Health.Status}}' api` | Inspect container metadata & healthcheck status |
| `docker stats` | `docker stats --no-stream` | Snapshot container CPU/memory/network usage |
| `docker stop` / `rm` | `docker stop api && docker rm api` | Gracefully stop (`SIGTERM`) and remove container |

## 3. Volumes, Networks & Cleanup

| Command | Example | Purpose |
|---|---|---|
| `docker volume ls` | `docker volume ls` | List persistent named volumes |
| `docker network ls` | `docker network ls` | List bridge/host/overlay networks |
| `docker system df` | `docker system df` | Check disk usage of images, containers, volumes |
| `docker system prune` | `docker system prune -f` | Remove unused stopped containers, networks, dangling images |

## 4. Docker Compose

| Command | Example | Purpose |
|---|---|---|
| `docker compose up` | `docker compose up -d --build` | Build images and start all stack services detached |
| `docker compose ps` | `docker compose ps` | Show service status and healthcheck state |
| `docker compose logs` | `docker compose logs -f api` | Tail logs for a specific service |
| `docker compose exec` | `docker compose exec postgres psql -U appuser -d appdb` | Run command inside a Compose service |
| `docker compose config` | `docker compose config -q` | Validate resolved Compose YAML syntax |
| `docker compose down` | `docker compose down -v` | Stop stack (`-v` also removes named volumes) |
