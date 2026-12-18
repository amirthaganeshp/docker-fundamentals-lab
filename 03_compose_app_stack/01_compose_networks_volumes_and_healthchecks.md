# 03.1 · Docker Compose Architecture, Complete `compose.yaml` Structure & Commands

Single containers run one process. Real applications need a **Web API + Postgres DB + Redis Cache** starting in healthcheck order, sharing private DNS names, and persisting database data across restarts—which **`compose.yaml`** defines in one declarative file!

---

## 1. Visual Docker Compose Architecture

```mermaid
flowchart LR
  YAML["📄 compose.yaml\n(services, volumes, networks)"] -- "docker compose up" --> CLI["🐳 Docker Compose CLI\n(reads YAML & creates resources)"]
  subgraph Host["Docker Engine (Host Machine)"]
    CLI --> Web["🌐 web / api (:8080:8000)"]
    CLI --> DB["🗄️ db (postgres:17-alpine)"]
    CLI --> RD["⚡ cache (redis:7)"]
    Web <--> Net{{"🔗 Custom Bridge Network (backend DNS)"}}
    DB <--> Net
    RD <--> Net
    DB <--> Vol[("💾 Named Volume: db_data")]
    Web -. "image / build" .- Imgs[("📦 Local / Docker Hub Images")]
  end
```

---

## 2. Annotated Full `compose.yaml` Structure

```yaml
# 1. Project Name (Optional — defaults to parent folder name)
name: my-webapp

# 2. Services (Containers & internal DNS hostnames: web, db)
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8000"                              # HOST:CONTAINER
    environment:
      DATABASE_URL: postgres://user:pass@db:5432/appdb
    env_file:
      - .env
    volumes:
      - .:/app                                   # Bind mount (live dev sync)
    depends_on:
      db:
        condition: service_healthy               # Wait until pg_isready passes!
    restart: unless-stopped
    networks:
      - backend

  db:
    image: postgres:17-alpine                    # Pulls prebuilt image from Hub
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: appdb
    volumes:
      - db_data:/var/lib/postgresql/data         # Named persistent volume
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d appdb"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - backend

# 3. Persistent Volumes
volumes:
  db_data:

# 4. Custom Networks
networks:
  backend:
```

---

## 3. Top-Level YAML Components

| Key | Required? | What It Controls |
|---|---|---|
| **`name:`** | Optional | Prefixes container, network, and volume names cleanly (defaults to folder name). |
| **`services:`** | **Yes** | Defines every container (`web`, `db`, `redis`). Each key also acts as an **internal DNS hostname** (`db:5432`). |
| **`volumes:`** | Optional | Declares Docker-managed named persistent storage (`db_data`) surviving `docker compose down`. |
| **`networks:`** | Optional | Isolates communication tiers (e.g., public `frontend` vs private `backend` network). |
| **`configs:` & `secrets:`** | Optional | Mounts non-sensitive configs (`configs`) or API keys/TLS certs (`secrets`) securely without baking into images/ENV! |
| **`include:`** | Optional | Imports external Compose files so large stacks split infra/databases cleanly across teams. |

---

## 4. Service-Level Configuration Keys

| Service Key | What It Means & Options |
|---|---|
| **`image` vs `build`** | `image: postgres:17-alpine` pulls a pre-built registry image; `build:` compiles your local `Dockerfile`. |
| **`ports`** | Maps `"HOST:CONTAINER"` (`"8080:8000"`) so browsers hit `localhost:8080` → container port `8000`. |
| **`environment` & `env_file`** | Injects runtime env vars inline or from a `.env` file (add `.env` to `.gitignore`!). |
| **`volumes` (service-level)** | Named volume (`db_data:/var/lib/postgresql/data`) persists DB state; bind mount (`./src:/app`) mirrors live code edits. |
| **`depends_on` & `healthcheck`** | Plain `depends_on` only waits for container start—pair with **`condition: service_healthy`** so `web` waits until Postgres is truly accepting SQL! |
| **`restart`** | Crash/reboot recovery policy: `no` (default), `always`, `on-failure`, `unless-stopped`. |

---

## 5. Essential `docker compose` CLI Commands

| Command | What It Does | When to Use |
|---|---|---|
| `docker compose up -d --build` | Rebuild changed Dockerfiles & start stack in background | Start local stack cleanly after pulling code |
| `docker compose ps` | List stack containers, exposed ports & `(healthy)` status | Verify every service passed its healthcheck |
| `docker compose logs -f web` | Tail live logs from one (`web`) or all services | Debug HTTP 500s or startup crashes |
| `docker compose exec db psql -U user appdb` | Open interactive tool/shell inside running Compose service | Inspect database tables directly |
| `docker compose config` | Validate YAML syntax & print merged final configuration | Catch typos before running containers |
| `docker compose down` / `down -v` | Stop & remove containers + networks (`-v` ALSO wipes volumes!) | Tear down stack cleanly (`down -v` for fresh DB reset) |
