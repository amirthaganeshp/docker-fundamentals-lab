# Multi-Stage Builds & Layer Caching

Comparing [Dockerfile.naive](Dockerfile.naive) against [Dockerfile.optimized](Dockerfile.optimized):

1. **Dependency caching:** Copying `requirements.txt` and installing into `/opt/venv` *before* `COPY app.py` ensures source-only edits reuse the cached dependency layer.
2. **Multi-stage separation:** Build headers/compilers stay in the `builder` stage; only `/opt/venv` and `app.py` enter the `runtime` image.
3. **Hardening:** `runtime` runs as non-root `appuser` with `HEALTHCHECK` enabled.
