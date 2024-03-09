"""Minimal HTTP JSON service designed for containerized healthchecks."""

from __future__ import annotations

import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class AppHandler(BaseHTTPRequestHandler):
    """Serve /health and /info JSON endpoints."""

    def do_GET(self) -> None:
        if self.path == "/health":
            payload = {"status": "ok"}
            code = 200
        elif self.path == "/info":
            payload = {
                "service": os.getenv("SERVICE_NAME", "docker-fundamentals-api"),
                "env": os.getenv("APP_ENV", "dev"),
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
        """Silence default stderr access logs during unit tests."""
        return


def main() -> None:
    port = int(os.getenv("PORT", "8080"))
    server = ThreadingHTTPServer(("0.0.0.0", port), AppHandler)
    server.serve_forever()


if __name__ == "__main__":
    main()
