from __future__ import annotations

from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

from python.dataset_summary import preview_dataset, summarize_dataset
from python.eda import generate_eda
from python.json_utils import handle_options, read_json_body, send_error, send_json
from python.model_training import default_model_results, train_models


class LocalApiHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        handle_options(self)

    def do_GET(self):
        try:
            parsed = urlparse(self.path)
            if parsed.path == "/api/dataset/summary":
                send_json(self, summarize_dataset())
                return
            if parsed.path == "/api/dataset/preview":
                query = parse_qs(parsed.query)
                send_json(self, preview_dataset(
                    page=int(query.get("page", ["1"])[0] or 1),
                    page_size=int(query.get("pageSize", ["25"])[0] or 25),
                    search=query.get("search", [""])[0] or "",
                    sort_by=query.get("sortBy", [""])[0] or "",
                    sort_direction=query.get("sortDirection", ["asc"])[0] or "asc",
                ))
                return
            if parsed.path == "/api/eda":
                send_json(self, generate_eda())
                return
            if parsed.path == "/api/model/default":
                send_json(self, default_model_results())
                return
            send_error(self, "Not found", status=404)
        except Exception as exc:
            send_error(self, str(exc), status=500)

    def do_POST(self):
        try:
            parsed = urlparse(self.path)
            if parsed.path == "/api/model/train":
                send_json(self, train_models(read_json_body(self)))
                return
            send_error(self, "Not found", status=404)
        except ValueError as exc:
            send_error(self, str(exc), status=400)
        except Exception as exc:
            send_error(self, str(exc), status=500)


def main():
    server = HTTPServer(("127.0.0.1", 5328), LocalApiHandler)
    print("Local Python API available at http://127.0.0.1:5328")
    server.serve_forever()


if __name__ == "__main__":
    main()
