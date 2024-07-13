"""Tests for the containerized HTTP app and Dockerfile/Compose policy audit."""

from __future__ import annotations

import importlib.util
import json
import threading
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _load_module(name: str, rel_path: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel_path)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


app_mod = _load_module("single_app", "01_single_container_app/app.py")
audit_mod = _load_module("docker_audit", "04_dockerfile_lint_and_audit/docker_audit.py")


def test_http_app_health_info_and_404() -> None:
    server = ThreadingHTTPServer(("127.0.0.1", 0), app_mod.AppHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/health") as resp:
            assert resp.status == 200
            assert json.loads(resp.read().decode("utf-8")) == {"status": "ok"}

        with urllib.request.urlopen(f"http://127.0.0.1:{port}/info") as resp:
            assert resp.status == 200
            body = json.loads(resp.read().decode("utf-8"))
            assert body["service"] == "docker-fundamentals-api"

        with pytest.raises(urllib.error.HTTPError) as exc:
            urllib.request.urlopen(f"http://127.0.0.1:{port}/unknown")
        assert exc.value.code == 404
    finally:
        server.shutdown()
        server.server_close()


def test_production_dockerfiles_and_compose_pass_audit() -> None:
    assert audit_mod.main(["--root", str(ROOT)]) == 0


def test_naive_dockerfile_triggers_expected_findings() -> None:
    findings = audit_mod.audit_dockerfile(
        ROOT / "02_multistage_and_optimization" / "Dockerfile.naive"
    )
    assert any("non-root USER" in msg for msg in findings)
    assert any("HEALTHCHECK" in msg for msg in findings)
