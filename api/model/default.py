from http.server import BaseHTTPRequestHandler

from python.json_utils import handle_options, send_error, send_json
from python.model_training import default_model_results


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        handle_options(self)

    def do_GET(self):
        try:
            send_json(self, default_model_results())
        except Exception as exc:
            send_error(self, str(exc), status=500)
