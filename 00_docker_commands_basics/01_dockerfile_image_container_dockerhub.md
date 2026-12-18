# 00.1 · Docker Architecture, Typical `Dockerfile` Structure & All Instructions

Understanding Docker starts with **four core building blocks** (`Dockerfile`, `Docker Image`, `Docker Hub`, `Docker Container`) and knowing how to structure a `Dockerfile` from **least-changed to most-changed layers** so builds stay fast and secure.

---

## 1. Visual Lifecycle (`Dockerfile ─▶ Image (Layers) ─▶ Container`)

```mermaid
flowchart LR
  DF["📄 1. Dockerfile (Text Recipe)"] -- "docker build -t app:1.0 ." --> IMG["🥞 2. Docker Image (Immutable Layers)"]
  HUB["☁️ 3. Docker Hub (Registry)"] -- "docker pull python:3.12-slim" --> DF
  IMG -- "docker push user/app:1.0" --> HUB
  IMG -- "docker run -d -p 8080:8000" --> CONT["📦 4. Container (Live Instance + Thin RW Layer)"]
  VOL[("💾 Persistent Volume")] <--> CONT
```

| Building Block | What It Is | Real-World Analogy | Mutability |
|---|---|---|---|
| **`Dockerfile`** | Plain-text build recipe (`FROM`, `COPY`, `RUN`, `CMD`) | Source code / cooking recipe | Text file you version in Git |
| **`Docker Image`** | Read-only stacked filesystem layers (`base + deps + app`) | Compiled binary / Class blueprint | **Immutable** (rebuild new tag to update) |
| **`Docker Hub`** | Cloud registry hosting official & custom images | GitHub / PyPI for container images | Hosted versioned repositories |
| **`Docker Container`** | Isolated running Linux process (`namespaces` + `cgroups`) | Running instance of a Class | Ephemeral writable top layer (+ optional Volume) |

---

## 2. Typical Top-Down `Dockerfile` Structure (Cache-Optimal Order)

Place **slowly changing layers at the top** (base OS, `requirements.txt`) and **rapidly changing layers at the bottom** (`COPY . .`) so code edits reuse cached dependency layers in ~1 second:

```dockerfile
# 1. Parser Directive (Optional — must be very first line!)
# syntax=docker/dockerfile:1

# 2. Base Image
FROM python:3.12-slim

# 3. Metadata, Build Arguments & Environment Variables
ARG APP_VERSION=1.0.0
LABEL maintainer="dev@example.com" version="${APP_VERSION}"
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# 4. Working Directory
WORKDIR /app

# 5. Dependencies & Build Commands (Cached separately from app source!)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 6. Application Source Code (Changes most often -> placed after deps!)
COPY . .

# 7. Security, Networking & Health Metadata
RUN useradd -m appuser
USER appuser
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')" || exit 1

# 8. Runtime Execution
CMD ["python", "app.py"]
```

---

## 3. Major `Dockerfile` Instructions & Components Explained

### 1. Parser Directives & Comments
- **`# syntax=docker/dockerfile:1` / `# escape=\`:** Special top-of-file directives telling BuildKit which parser rules/escape character (`\` on Linux, `` ` `` on Windows) to use.
- **`#` Comments:** Standard comments ignored by Docker during builds.

### 2. Base Image & Build Arguments (`FROM`, `ARG`)
- **`FROM`:** Every `Dockerfile` starts with `FROM` (except optional `ARG` / parser directives) specifying the parent image (`python:3.12-slim`, `ubuntu:24.04`, `node:22`). Using multiple `FROM` blocks defines a **multi-stage build** (`builder` → `runtime`).
- **`ARG`:** Build-time variables customizable via `docker build --build-arg APP_VERSION=2.0 .`. Unlike `ENV`, **`ARG` values vanish once the image finishes building**!

### 3. Environment & Working Directory (`WORKDIR`, `ENV`)
- **`WORKDIR`:** Sets (and creates if missing) the active folder inside the image for every `RUN`, `COPY`, `ADD`, `CMD`, and `ENTRYPOINT` that follows.
- **`ENV`:** Persistent runtime environment variables baked into the final running container (`$PYTHONUNBUFFERED`).

### 4. File Transfer & Layer Execution (`COPY`, `ADD`, `RUN`)
- **`COPY`:** Copies local files from build context into image (`COPY requirements.txt .`). **Preferred** for standard file transfers. Always pair with `.dockerignore`!
- **`ADD`:** Like `COPY`, plus auto-extracts local `.tar` archives and can fetch remote URLs (avoid `ADD` when plain `COPY` works).
- **`RUN`:** Executes shell commands *at build time* (`apt-get install`, `pip install`, `useradd`) and commits filesystem changes as a read-only layer.

### 5. Runtime Security, Storage & Health (`USER`, `EXPOSE`, `VOLUME`, `HEALTHCHECK`)
- **`USER`:** Switches away from `root` to least-privilege `appuser` for subsequent `RUN` and container startup.
- **`EXPOSE`:** Documents which port the app listens on (`8000/tcp`). Remember: **you still need `-p 8080:8000` in `docker run` to publish externally!**
- **`VOLUME`:** Declares an external mount point outside the container's ephemeral writable layer.
- **`HEALTHCHECK`:** Periodic self-test command so Compose/Orchestrators know whether the app is actually serving requests vs crashed/hung.

### 6. Container Startup (`ENTRYPOINT` vs `CMD`)
| Instruction | Role | Overridden by `docker run ... <args>`? | Best Practice |
|---|---|---|---|
| **`ENTRYPOINT`** | Fixes the **primary executable** (`["python", "-m", "http.server"]`) | **No** — extra `docker run` args get *appended* to `ENTRYPOINT`! | CLI tools or containers acting like executables |
| **`CMD`** | Supplies **default startup command** OR default args to `ENTRYPOINT` (last `CMD` wins) | **Yes** — completely replaced if you pass a command to `docker run` | Default web server (`CMD ["python", "app.py"]`) |

---

## 4. Docker Hub — Why Registries Matter
**[Docker Hub](https://hub.docker.com/)** stores official bases (`python`, `postgres`, `redis`, `nginx`) and your custom-built images so CI pipelines, teammates, and Kubernetes clusters pull identical tested builds (`docker login` → `docker build -t user/app:1.0 .` → `docker push user/app:1.0`).
