"""Protected Vercel adapter; the independent numerical validator is unchanged."""
import hashlib
import hmac
import json
import os
import re
import sys
import tempfile
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.request import Request, build_opener, HTTPRedirectHandler

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'validation'))
from validate_signals import validate

MAX_BYTES = 512 * 1024 * 1024
PATH_PATTERN = re.compile(r'validation/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.json')
HOST_PATTERN = re.compile(r'[a-z0-9_-]+\.private\.blob\.vercel-storage\.com', re.I)

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def validate_blob(pathname, host, token):
    if not PATH_PATTERN.fullmatch(pathname) or not HOST_PATTERN.fullmatch(host):
        raise ValueError('Invalid evidence location.')
    request = Request(f'https://{host}/{pathname}?cache=0', headers={'Authorization': f'Bearer {token}', 'Accept-Encoding': 'identity'})
    digest = hashlib.sha256()
    size = 0
    with tempfile.TemporaryFile(mode='w+b') as evidence:
        with build_opener(NoRedirect()).open(request, timeout=30) as response:
            while True:
                chunk = response.read(1024 * 1024)
                if not chunk:
                    break
                size += len(chunk)
                if size > MAX_BYTES:
                    raise ValueError('Evidence exceeds 512 MiB.')
                digest.update(chunk)
                evidence.write(chunk)
        evidence.seek(0)
        try:
            result = validate(json.load(evidence))
            result['sha256'] = digest.hexdigest()
        except (ValueError, KeyError, TypeError, AttributeError, IndexError, OverflowError) as exc:
            result = {'status': 'INCONCLUSIVE', 'error': str(exc)[:512], 'scope': 'Evidence could not be validated.'}
    return result


class handler(BaseHTTPRequestHandler):
    def reply(self, status, body):
        payload = json.dumps(body, ensure_ascii=True, allow_nan=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_POST(self):
        code = os.environ.get('CLOUD_VALIDATION_CODE', '')
        host = os.environ.get('CLOUD_BLOB_HOST', '')
        token = os.environ.get('BLOB_READ_WRITE_TOKEN', '')
        origin = os.environ.get('PUBLIC_ORIGIN', '')
        supplied = self.headers.get('Authorization', '')
        if (os.environ.get('CLOUD_VALIDATION_ENABLED') != '1' or len(code) < 32
                or not token or not HOST_PATTERN.fullmatch(host) or not origin
                or self.headers.get('Origin') != origin
                or not hmac.compare_digest(supplied.encode(), f'Bearer {code}'.encode())):
            return self.reply(403, {'error': 'Cloud validation access denied.'})
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= 4096:
                return self.reply(400, {'error': 'Invalid request size.'})
            body = json.loads(self.rfile.read(length))
            pathname = body.get('pathname') if isinstance(body, dict) else None
            if not isinstance(pathname, str) or not PATH_PATTERN.fullmatch(pathname):
                return self.reply(400, {'error': 'Invalid evidence path.'})
            result = validate_blob(pathname, host, token)
            return self.reply(200, result)
        except Exception:
            return self.reply(503, {'error': 'Cloud validation failed. Use the local Python CLI if the evidence exceeds cloud resources.'})
