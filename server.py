"""Gag Studio static web app. Python 3.8+ standard library only."""
import argparse
import errno
import ipaddress
import os
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import socket
import sys
import webbrowser

ROOT = Path(__file__).resolve().parent / "web"
MIME = {
    "index.html": "text/html; charset=utf-8",
    "stories.js": "text/javascript; charset=utf-8",
    "director.js": "text/javascript; charset=utf-8",
    "film.js": "text/javascript; charset=utf-8",
    "app.js": "text/javascript; charset=utf-8",
    "dm.ttf": "font/ttf",
    "mm.ttf": "font/ttf",
    "score.mp3": "audio/mpeg",
    "OFL.txt": "text/plain; charset=utf-8",
    "OFL-DM.txt": "text/plain; charset=utf-8",
}
NETWORKS = [ipaddress.ip_network(x) for x in
            ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"]]

def validated_host(address):
    if address == "localhost":
        return "127.0.0.1"
    try:
        ip = ipaddress.IPv4Address(address)
    except ValueError as exc:
        raise ValueError("Use a single private IPv4 address or localhost.") from exc
    if ip.is_loopback or any(ip in n for n in NETWORKS):
        return str(ip)
    raise ValueError("Use localhost or the VM's private IPv4 address.")

def validate_port(value):
    port = int(value)
    if not 1024 <= port <= 65535:
        raise ValueError("Choose a port from 1024 to 65535.")
    return port

def load_assets():
    assets = {}
    for name, mime in MIME.items():
        path = ROOT / name
        if path.is_symlink() or not path.is_file():
            raise OSError("Missing web asset: " + name + ". Extract the whole package.")
        assets["/" + name] = (mime, path.read_bytes())
    assets["/"] = assets["/index.html"]
    assets["/healthz"] = ("text/plain; charset=utf-8", b"Gag Studio OK\n")
    return assets

class AppHandler(BaseHTTPRequestHandler):
    server_version = "GagStudio/2"
    sys_version = ""
    timeout = 10

    def log_message(self, *args):
        # No request log or user content is retained.
        pass

    def do_HEAD(self):
        self.serve(False)

    def do_GET(self):
        self.serve(True)

    def serve(self, body):
        host = self.headers.get("Host", "").lower()
        if host not in self.server.hosts:
            return self.send_error(400, "Open the printed local URL")
        key = self.path.partition("?")[0]
        if key not in self.server.assets:
            return self.send_error(404, "Not found")
        mime, data = self.server.assets[key]
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; object-src 'none'; base-uri 'none'; "
                         "frame-ancestors 'none'; img-src 'self' data:; "
                         "style-src 'self' 'unsafe-inline'; media-src 'self' blob:; "
                         "font-src 'self'; script-src 'self'; connect-src 'self'")
        self.end_headers()
        if body:
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                pass

class StudioServer(ThreadingHTTPServer):
    request_queue_size = 32
    allow_reuse_address = os.name != "nt"
    def server_bind(self):
        if os.name == "nt" and hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

def main():
    cli = argparse.ArgumentParser(description="Gag Studio local server")
    cli.add_argument("--bind", default="127.0.0.1", type=validated_host)
    cli.add_argument("--port", default=8787, type=validate_port)
    cli.add_argument("--open", action="store_true", help="Open the default browser")
    cli.add_argument("--next-free", action="store_true", help="Try up to nine nearby ports")
    cli.add_argument("--check",action="store_true",help="Validate files and settings only")
    args = cli.parse_args()
    assets = load_assets()
    if args.check:
        print("Gag Studio assets OK")
        return
    last = min(65535, args.port + (9 if args.next_free else 0))
    for port in range(args.port, last+1):
        try:
            httpd = StudioServer((args.bind, port), AppHandler)
            break
        except OSError as e:
            if port == last or e.errno not in (errno.EADDRINUSE, 10048, 10013):
                raise
    with httpd:
        httpd.assets = assets
        httpd.hosts = {f"{args.bind}:{port}"}
        local = args.bind == "127.0.0.1"
        if local:
            httpd.hosts.add(f"localhost:{port}")
        url = "http://{}:{}/".format("localhost" if local else args.bind,port)
        print("Gag Studio  |  3D Comedy Maker\nOpen " + url, flush=True)
        if local:
            print("Alternative: http://127.0.0.1:{}/".format(port),flush=True)
        print("Press Ctrl+C to stop.", flush=True)
        if args.open:
            try:
                webbrowser.open_new_tab(url)
            except Exception:
                print("Open the URL above manually.",flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == "__main__":
    try:
        main()
    except OSError as exc:
        print("Could not start Gag Studio:", exc, file=sys.stderr)
        sys.exit(1)
