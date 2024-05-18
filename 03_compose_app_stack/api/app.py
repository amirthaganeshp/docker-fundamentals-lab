"""Compose API service reading DATABASE_URL and REDIS_URL from environment."""

from __future__ import annotations

import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class StackHandler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path == "/health":
            payload = {
                "status": "ok",
                "postgres_configured": bool(os.getenv("DATABASE_URL")),
                "redis_configured": bool(os.getenv("REDIS_URL")),
            }
            code = 200
        else:
            payload = {"error": "not_found"}
            code = 404
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args: object) -> None:
        return


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8080), StackHandler).serve_forever()
