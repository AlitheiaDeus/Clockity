#!/usr/bin/env python3
"""
Clockity 5 Local Server (Port 0 + Local JSON Prefs)
Binds to ephemeral port 0 to avoid port conflicts and browser caching,
while persisting preferences to clockity_prefs.json via /api/prefs.
"""
import functools
import http.server
import json
import os
import sys
import webbrowser

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
PREFS_FILE = os.path.join(ROOT_DIR, "clockity_prefs.json")
MAX_PREFS_BYTES = 65536


class ClockityHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, status: int, payload: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self) -> None:
        if self.path.split("?", 1)[0] == "/api/prefs":
            data = b"{}"
            if os.path.isfile(PREFS_FILE):
                try:
                    with open(PREFS_FILE, "rb") as f:
                        raw = f.read()
                    json.loads(raw.decode("utf-8"))
                    data = raw
                except (OSError, ValueError):
                    data = b"{}"
            self._send_json(200, data)
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self.path.split("?", 1)[0] != "/api/prefs":
            self._send_json(404, b'{"error":"not found"}')
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, b'{"error":"invalid content-length"}')
            return
        if length < 0 or length > MAX_PREFS_BYTES:
            self._send_json(400, b'{"error":"payload too large"}')
            return
        raw = self.rfile.read(length)
        try:
            parsed = json.loads(raw.decode("utf-8"))
            if not isinstance(parsed, dict):
                raise ValueError("prefs must be a JSON object")
        except (UnicodeDecodeError, ValueError):
            self._send_json(400, b'{"error":"invalid json"}')
            return
        with open(PREFS_FILE, "w", encoding="utf-8") as f:
            json.dump(parsed, f, indent=2)
        self._send_json(200, b'{"ok":true}')


def main() -> None:
    handler = functools.partial(ClockityHandler, directory=ROOT_DIR)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    host, port = server.server_address
    url = f"http://{host}:{port}/Clockity5.html"

    print(f"Clockity 5 serving on {url}")
    print("Press Ctrl+C to stop.")

    if "--no-browser" not in sys.argv:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nClockity server stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
