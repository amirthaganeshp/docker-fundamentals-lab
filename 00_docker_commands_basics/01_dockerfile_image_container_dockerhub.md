# 00.1 · High-Level Docker Architecture: `Dockerfile`, Image, Container & Docker Hub

Understanding Docker becomes effortless once you separate **four distinct building blocks**: the text recipe (**`Dockerfile`**), the immutable template (**`Docker Image`**), the remote library (**`Docker Hub`**), and the live running instance (**`Container`**).

---

## 1. Visual End-to-End Docker Lifecycle

```mermaid
flowchart LR
  DF["1. Dockerfile (Text Recipe)"] -- "docker build -t app:1.0 ." --> IMG["2. Docker Image (Read-Only Layers)"]
  HUB["3. Docker Hub (Cloud Registry)"] -- "docker pull python:3.12-slim" --> DF
  IMG -- "docker push user/app:1.0" --> HUB
  IMG -- "docker container run -d -p 8080:80" --> CONT["4. Running Container (+ Thin Writable Layer)"]
  VOL[("Named Volume (Persistent Data)")] <--> CONT
```

```text
Analogy in Software Engineering:
  Dockerfile    = Source Code / Recipe (instructions.txt)
  Docker Image  = Compiled Read-Only Binary / Class Template (immutable layers)
  Docker Hub    = GitHub / PyPI for Images (push, pull, share versions)
  Container     = Running Process / Instance of that Class (isolated via namespaces & cgroups!)
```

---

## 2. Deep Dive Into Each Concept

### A. What Is a `Dockerfile`?
A plain-text script containing step-by-step instructions Docker reads from top to bottom to assemble a reproducible image automatically.
- **Why we need it:** Stops *"works on my laptop"* drift—every environment gets the exact same OS, packages, non-root user, and startup command.
- **Key instructions:** `FROM` (base image), `WORKDIR` (target folder), `COPY` (add code/deps), `RUN` (install packages during build), `ENV` (env vars), `USER` (non-root security), `EXPOSE` (port docs), `HEALTHCHECK` (liveness check), `CMD` (default start command).

### B. What Is a `Docker Image`?
An **immutable, read-only package** composed of stacked filesystem **layers** (base OS + runtime + dependencies + your app code).
- **Why layers matter:** If 10 containers launch from the same `python:3.12-slim` image, Docker stores those read-only base layers **once** on disk cleanly! Only a tiny writable top layer is created per running container.
- **Immutable rule:** You never patch an existing image directly—you update the `Dockerfile` and rebuild a tagged new version (`v1.0.1`).

### C. What Is a `Docker Container`?
A live, isolated Linux process instantiated from a Docker Image using Linux **namespaces** (private PIDs, network IP, filesystem view) and **cgroups** (CPU/RAM caps).
- **Ephemeral writable layer:** Files written inside a running container vanish when removed (`docker rm`), which is why databases must mount **`Docker Volumes`** outside the container!

### D. What Is `Docker Hub`? (And Useful Features)
**[Docker Hub](https://hub.docker.com/)** is the default cloud container registry where public, official, and private repositories of Docker Images live.
- **Useful Things on Docker Hub:**
  1. **Docker Official Images (`python`, `postgres`, `redis`, `nginx`, `alpine`):** Curated, security-updated base images you build on top of cleanly.
  2. **Version Tags (`:3.12-slim`, `:16-alpine`):** Lets you pin exact minor/OS flavors instead of risky floating `:latest`.
  3. **Public & Private Image Hosting:** Push your own custom built images (`docker login` → `docker push username/api:1.0.0`) so teammates, CI/CD, and Kubernetes clusters can `pull` and run identical builds anywhere!
  4. **Automated Builds & Vulnerability Insights:** Scan layers for known CVEs before deploying to production.
