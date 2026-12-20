"""Máy chủ xem thử trên máy: python3 serve.py  ->  http://localhost:8765
Phục vụ URL không đuôi: /tour -> tour.html."""
import http.server, os, socketserver

class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.path.split('?')[0].split('#')[0]
        if path.endswith('.html'):  # chuyển /tour.html -> /tour cho giống máy chủ thật
            self.send_response(301); self.send_header('Location', path[:-5] or '/'); self.end_headers(); return None
        if path != '/' and '.' not in os.path.basename(path) and os.path.isfile(self.translate_path(path) + '.html'):
            self.path = path + '.html' + self.path[len(path):]
        return super().send_head()

os.chdir(os.path.dirname(os.path.abspath(__file__)))
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('', 8765), H) as s:
    print('http://localhost:8765'); s.serve_forever()
