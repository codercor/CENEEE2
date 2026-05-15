from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from python.dataset_summary import preview_dataset
from python.json_utils import handle_options, send_error, send_json


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        handle_options(self)

    def do_GET(self):
        try:
            query = parse_qs(urlparse(self.path).query)
            payload = preview_dataset(
                page=int(query.get("page", ["1"])[0] or 1),
                page_size=int(query.get("pageSize", ["25"])[0] or 25),
                search=query.get("search", [""])[0] or "",
                sort_by=query.get("sortBy", [""])[0] or "",
                sort_direction=query.get("sortDirection", ["asc"])[0] or "asc",
            )
            send_json(self, payload)
        except Exception as exc:
            send_error(self, str(exc), status=500)
