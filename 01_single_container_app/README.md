# 01 · Single-Container Security & Hardening (`Dockerfile`)

Build a minimal Python HTTP container with **pinned base image tags**, **`.dockerignore` context filtering**, **non-root `USER appuser`**, and a **`HEALTHCHECK`** probe.

## Guides & Files
- **[01_dockerfile_hardening_and_healthcheck.md](01_dockerfile_hardening_and_healthcheck.md)** — Visual container build context, why `root` containers pose privilege-escalation risks, and `CMD` exec vs shell form.
- Files: [Dockerfile](Dockerfile) · [.dockerignore](.dockerignore) · [app.py](app.py)
