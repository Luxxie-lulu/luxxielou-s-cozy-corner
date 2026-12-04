#!/usr/bin/env bash
set -euo pipefail

SITE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOST="127.0.0.1"
PORT=8765

# Check if our site is already being served on 127.0.0.1:8765
is_our_site_running() {
  python3 - "$HOST" "$PORT" <<'PY'
import sys, urllib.request
host, port = sys.argv[1], int(sys.argv[2])
try:
    with urllib.request.urlopen(f"http://{host}:{port}/", timeout=0.6) as resp:
        body = resp.read(2048).decode("utf-8", errors="ignore")
        sys.exit(0 if "Luxxielou's Cozy Corner" in body else 1)
except Exception:
    sys.exit(1)
PY
}

# Find a free port starting at 8765 if 8765 is occupied by something else
find_free_port() {
  python3 - "$HOST" <<'PY'
import socket, sys
host = sys.argv[1]
for p in range(8765, 8785):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex((host, p)) != 0:
            print(p)
            sys.exit(0)
sys.exit(1)
PY
}

if ! is_our_site_running; then
  PORT="$(find_free_port)"
  nohup python3 - "$HOST" "$PORT" "$SITE_DIR" </dev/null >/dev/null 2>&1 <<'PY' &
import functools, http.server, sys

host, port, directory = sys.argv[1], int(sys.argv[2]), sys.argv[3]

class CozyHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Embedder-Policy", "require-corp")
        super().end_headers()

handler = functools.partial(CozyHandler, directory=directory)
http.server.ThreadingHTTPServer((host, port), handler).serve_forever()
PY
  # Wait up to 3 seconds for the server to listen
  python3 - "$HOST" "$PORT" <<'PY'
import socket, sys, time
host, port = sys.argv[1], int(sys.argv[2])
deadline = time.time() + 3.0
while time.time() < deadline:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex((host, port)) == 0:
            sys.exit(0)
    time.sleep(0.1)
sys.exit(1)
PY
fi

URL="http://${HOST}:${PORT}/"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1
else
  echo "Open in browser: $URL"
fi
