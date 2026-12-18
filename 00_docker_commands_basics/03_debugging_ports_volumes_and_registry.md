# 00.3 · Ports, Debugging (`exec`/`logs`/`stats`/`inspect`), Volumes, `build` & Registry

Everything needed to wire ports to your laptop, step inside running containers, read logs/metrics, persist database state via volumes, build images, and publish to Docker Hub.

---

## 1. Port Mapping & Running Commands Inside Containers (`-p`, `exec`, `logs`, `inspect`)

```text
Port Mapping (-p 8080:8000):
  Laptop Browser (http://localhost:8080) ──▶ Host Port 8080 ──▶ Container Port 8000 (API)
```

| Command | Flags & Syntax | What It Does & When to Use | Example |
|---|---|---|---|
| **Port Mapping (`-p`)** | `docker run -d -p <host>:<container> --name <n> <img>` | Exposes isolated container port to your host machine/network | `$ docker run -d -p 8080:8000 --name api web-api:1.0` |
| **`docker exec`** | `docker exec [-d] [-i] [-t] [-e K=V] <c> <cmd>` | Runs a new one-off command *inside a currently running container* (**`-d`** background, **`-i`** keep STDIN open, **`-e`** env var) | `$ docker exec -it -e DEBUG=1 api sh` |
| **`docker logs`** | `docker logs [-f] <c>` | Reads `stdout`/`stderr` emitted by container (**`-f`** follows live stream!) | `$ docker logs -f api` |
| **`docker inspect`** | `docker inspect <c_or_img>` | Dumps full JSON config (IPs, mounts, env vars, health state, exit code) | `$ docker inspect api` |

---

## 2. Live Telemetry, File Copy, Snapshots & Persistent Volumes

| Command | Syntax | What It Does & When to Use | Example |
|---|---|---|---|
| **`docker container top`** | `docker container top <c>` | Runs `top`-style snapshot showing exact PIDs running inside that container | `$ docker container top api` |
| **`docker stats`** | `docker stats [c]` | Live CPU %, RAM usage, Network I/O, and Disk I/O stream per running container | `$ docker stats api` |
| **`docker cp`** | `docker cp <src> <dst>` | Copies files/dirs container ↔ host cleanly without rebuilding the image | `$ docker cp api:/app/debug.log ./debug.log`<br>`$ docker cp ./patch.py api:/app/patch.py` |
| **`docker commit`** | `docker commit <c> <new_img:tag>` | Snapshots a modified running container into a new local image *(prefer `Dockerfile` builds in production for reproducibility!)* | `$ docker commit api debug-api:v2` |
| **`docker volume`** | `docker volume ls \| create \| inspect <vol>` | Stores persistent data safely *outside* ephemeral container writable layers | `$ docker volume create pgdata`<br>`$ docker volume ls && docker volume inspect pgdata` |

---

## 3. Building & Publishing to Docker Hub (`build`, `login`, `push`)

```mermaid
flowchart LR
  Code["Dockerfile + ."] -- "1. docker build -t user/app:1.0 ." --> Local["Local Docker Image"]
  Local -- "2. docker login" --> Auth["Authenticated Docker Hub Session"]
  Auth -- "3. docker push user/app:1.0" --> Hub["Docker Hub Repository"]
```

```bash
# 1. Build image using Dockerfile in current directory (.) with name:tag
$ docker build -t youruser/web-api:1.0.0 .

# 2. Log in to Docker Hub interactively (prompts for username & token/password)
$ docker login

# 3. Push custom built image to Docker Hub so CI/Kubernetes can pull it
$ docker push youruser/web-api:1.0.0
```
