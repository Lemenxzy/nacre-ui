"""Open a prebuilt Nacre UI documentation site on the loopback interface."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import webbrowser


class PreviewHandler(SimpleHTTPRequestHandler):
    versioned_asset = False

    def send_head(self):
        path = Path(self.translate_path(self.path)).relative_to(self.directory).as_posix()
        self.versioned_asset = path.startswith("_astro/") or (
            path.startswith("runtime/") and re.search(r"\.[0-9a-f]{10}[./]", path) is not None
        )
        if not self.versioned_asset:
            # Different releases have the same archive mtime, even when their HTML changes.
            del self.headers["If-Modified-Since"]
        return super().send_head()

    def send_response(self, code, message=None):
        super().send_response(code, message)
        cache = "max-age=31536000, immutable" if self.versioned_asset and code in (200, 304) else "no-store"
        self.send_header("Cache-Control", cache)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=0, help="default: an available local port")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent / "site"
    handler = partial(PreviewHandler, directory=str(directory))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Nacre UI  {url}", flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
