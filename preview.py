"""Serve the static export locally, including its custom 404 page."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

root = Path(__file__).resolve().parent / "out"


class PortfolioHandler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code != 404 or not (root / "404.html").is_file():
            return super().send_error(code, message, explain)
        body = (root / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


if __name__ == "__main__":
    handler = partial(PortfolioHandler, directory=str(root))
    ThreadingHTTPServer(("127.0.0.1", 4173), handler).serve_forever()
