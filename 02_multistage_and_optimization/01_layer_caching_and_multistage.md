# 02.1 · Layer Cache Ordering & Multi-Stage Build Savings

## What It Means & Why We Need It
Every `RUN`, `COPY`, and `ADD` instruction creates an immutable stacked **layer**. If ANY earlier layer changes (e.g., `COPY . .` before `pip install`), Docker invalidates and **rebuilds EVERY layer below it**! Separately, compiling C-extension Python packages pulls `gcc` (~600 MB) into your final image—**multi-stage builds** discard `gcc` after compiling wheels cleanly!

---

## 1. Visual Layer Comparison (`Dockerfile.naive` vs `Dockerfile.optimized`)

```mermaid
flowchart LR
  subgraph Builder["Stage 1: builder (Discarded!)"]
    B1["FROM python:3.12 (Full + gcc)"] --> B2["RUN pip wheel -r requirements.txt"]
  end
  subgraph Runtime["Stage 2: slim Runtime (~138 MB)"]
    R1["FROM python:3.12-slim"] --> R2["COPY --from=builder /wheels"]
    R2 --> R3["COPY app.py + USER appuser"]
  end
  B2 -- "Copies ONLY compiled .whl files" --> R2
```

| Practice | Naive ([`Dockerfile.naive`](Dockerfile.naive)) | Optimized ([`Dockerfile.optimized`](Dockerfile.optimized)) |
|---|---|---|
| **Copy Order** | `COPY . .` *before* `pip install` → editing 1 line of `app.py` forces slow reinstall! | `COPY requirements.txt` → `pip install` → **`COPY app.py` LAST!** |
| **Build Compilers (`gcc`)** | Kept forever inside production image (~940 MB) | Left behind in Stage 1 (`--from=builder` copies only runtime wheels → ~138 MB!) |
