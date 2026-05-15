from http.server import BaseHTTPRequestHandler

from python.dataset_summary import summarize_dataset
from python.json_utils import handle_options, send_error, send_json


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        handle_options(self)

    def do_GET(self):
        try:
            send_json(self, summarize_dataset())
        except Exception as exc:
            send_error(self, str(exc), status=500)
