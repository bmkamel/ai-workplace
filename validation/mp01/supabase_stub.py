"""Minimal loopback-only Supabase-compatible stub for isolated public-page smoke tests."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json

HOST = "127.0.0.1"
PORT = 54321

class Handler(BaseHTTPRequestHandler):
    server_version = "ECS-Isolated-Supabase-Stub/1.0"

    def _send(self, status=200, body=None, headers=None):
        data = json.dumps([] if body is None else body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "http://127.0.0.1:8080")
        self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS")
        self.send_header("Content-Range", "0-0/0")
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        self._send(204, body={})

    def do_GET(self):
        if self.path.startswith("/auth/v1/user"):
            self._send(401, {"message": "synthetic unauthenticated session"})
        elif self.path.startswith("/auth/v1/health"):
            self._send(200, {"version": "isolated-stub"})
        else:
            self._send(200, [])

    def do_POST(self):
        if self.path.startswith("/auth/v1/token"):
            self._send(400, {"error": "synthetic auth disabled"})
        else:
            self._send(200, [])

    def do_PATCH(self):
        self._send(403, {"message": "writes disabled in isolated stub"})

    def do_DELETE(self):
        self._send(403, {"message": "writes disabled in isolated stub"})

    def log_message(self, fmt, *args):
        print("stub:", fmt % args)

if __name__ == "__main__":
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
