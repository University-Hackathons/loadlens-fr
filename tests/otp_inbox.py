"""Single-use SMTP sink for isolated Auth E2E tests. No forwarding or persistence."""

from email import message_from_bytes, policy
from email.utils import parseaddr
from http.server import BaseHTTPRequestHandler, HTTPServer
from re import fullmatch, search
from socketserver import StreamRequestHandler, ThreadingTCPServer
from threading import Thread

codes: dict[str, str] = {}


class Inbox(StreamRequestHandler):
    def handle(self):
        self.connection.settimeout(10)
        self.wfile.write(b"220 localhost\r\n")
        while line := self.rfile.readline(4096):
            if line.startswith(b"QUIT"):
                self.wfile.write(b"221 bye\r\n")
                return
            if line.startswith(b"DATA"):
                self.wfile.write(b"354 ready\r\n")
                data = bytearray()
                while (line := self.rfile.readline(4096)) not in (b".\r\n", b""):
                    data.extend(line)
                    if len(data) > 65536:
                        return
                message = message_from_bytes(bytes(data), policy=policy.default)
                recipient = parseaddr(str(message["To"]))[1]
                if recipient.endswith("@example.test"):
                    match = search(r"\b\d{6,10}\b", message.get_body().get_content())
                    if match:
                        codes[recipient] = match[0]
            self.wfile.write(b"250 localhost\r\n")


class ReadCode(BaseHTTPRequestHandler):
    def do_GET(self):
        match = fullmatch(r"/otp/([a-f0-9-]+@example\.test)", self.path)
        if not match or self.headers.get("Host") != "127.0.0.1:17654":
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(codes.pop(match[1], "").encode())

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    with ThreadingTCPServer(("127.0.0.1", 12525), Inbox) as smtp:
        Thread(target=smtp.serve_forever, daemon=True).start()
        HTTPServer(("127.0.0.1", 17654), ReadCode).serve_forever()
