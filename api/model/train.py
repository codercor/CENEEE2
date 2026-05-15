from http.server import BaseHTTPRequestHandler

from python.json_utils import handle_options, read_json_body, send_error, send_json
from python.model_training import train_models


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        handle_options(self)

    def do_POST(self):
        try:
            config = read_json_body(self)
            send_json(self, train_models(config))
        except ValueError as exc:
            send_error(self, str(exc), status=400)
        except Exception as exc:
            send_error(self, str(exc), status=500)
