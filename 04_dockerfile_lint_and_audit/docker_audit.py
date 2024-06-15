"""Static policy validator for Dockerfiles and Docker Compose configurations."""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Any

import yaml


def audit_dockerfile(path: Path) -> list[str]:
    """Check a Dockerfile for pinned base tags, non-root USER, HEALTHCHECK, and .dockerignore."""
    findings: list[str] = []
    text = path.read_text(encoding="utf-8")
    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip() and not line.strip().startswith("#")
    ]

    from_lines = [line for line in lines if line.upper().startswith("FROM ")]
    if not from_lines:
        findings.append(f"{path.name}: missing FROM instruction")
    for fl in from_lines:
        image_ref = fl.split()[1]
        if ":" not in image_ref or image_ref.endswith(":latest"):
            findings.append(f"{path.name}: base image '{image_ref}' must pin an explicit tag")

    if not any(line.upper().startswith("USER ") and line.split()[1] != "root" for line in lines):
        findings.append(f"{path.name}: missing non-root USER instruction")

    if not any(line.upper().startswith("HEALTHCHECK ") for line in lines):
        findings.append(f"{path.name}: missing HEALTHCHECK instruction")

    if not (path.parent / ".dockerignore").exists():
        findings.append(f"{path.name}: missing sibling .dockerignore file")

    return findings


def audit_compose(path: Path) -> list[str]:
    """Check a compose.yaml spec for pinned image tags, healthchecks, and named volumes."""
    findings: list[str] = []
    data: dict[str, Any] = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    services = data.get("services") or {}
    if not services:
        return [f"{path.name}: no services defined"]

    for svc_name, cfg in services.items():
        if not isinstance(cfg, dict):
            continue
        image = cfg.get("image")
        if image and (":" not in str(image) or str(image).endswith(":latest")):
            findings.append(f"{path.name}: service '{svc_name}' uses unpinned image '{image}'")
        if "healthcheck" not in cfg:
            findings.append(f"{path.name}: service '{svc_name}' missing healthcheck")

    if not data.get("volumes"):
        findings.append(f"{path.name}: expected named volumes for stateful services")

    return findings


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audit production Dockerfiles and compose specs.")
    parser.add_argument("--root", type=Path, default=Path("."))
    args = parser.parse_args(argv)

    findings: list[str] = []
    for df in sorted(args.root.rglob("Dockerfile*")):
        if df.name == "Dockerfile.naive":
            continue
        findings.extend(audit_dockerfile(df))

    for comp in sorted(args.root.rglob("compose.yaml")):
        findings.extend(audit_compose(comp))

    if findings:
        for item in findings:
            print(f"FAIL: {item}")
        return 1

    print("All production Dockerfiles and Compose specs passed policy checks.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
