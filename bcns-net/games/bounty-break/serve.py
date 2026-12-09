#!/usr/bin/env python3
"""Preview the static game locally: python3 serve.py, then open http://localhost:8000"""
import http.server
import socketserver
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
os.chdir(os.path.dirname(os.path.abspath(__file__)))
handler = http.server.SimpleHTTPRequestHandler
handler.extensions_map.update({
    '.js': 'text/javascript',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.css': 'text/css',
})
print(f'Bounty Break em http://localhost:{PORT}')
with socketserver.TCPServer(('', PORT), handler) as httpd:
    httpd.serve_forever()
