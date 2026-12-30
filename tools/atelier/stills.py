"""Makes the still pictures of the desk (public/images/atelier). Run from the project folder after changing anything in src/atelier:
   node_modules/.bin/rolldown tools/atelier/stage.js -o /tmp/stage/s.js --format esm && python3 tools/atelier/stills.py /tmp/stage
Needs Playwright with Chrome, and Pillow."""
import sys, io, functools, threading, http.server, pathlib, shutil
from playwright.sync_api import sync_playwright
from PIL import Image
tmp, out = pathlib.Path(sys.argv[1]), pathlib.Path('public/images/atelier'); out.mkdir(parents=True, exist_ok=True)
shutil.copy('public/fonts/instrument-sans-latin-wght-normal.woff2', tmp / 'is.woff2')
(tmp / 'index.html').write_text('<!doctype html><style>@font-face{font-family:"Instrument Sans Variable";src:url(is.woff2);font-weight:400 700}html,body{margin:0;background:transparent}canvas{display:block}</style><canvas></canvas><script type="module" src="s.js"></script>')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(tmp))); threading.Thread(target=srv.serve_forever, daemon=True).start()
jobs = [(f'desk-{l}-{t}{s}', dict(kind='hero', layout=l, night=n, p=p, w=w, h=h, dpr=d)) for l, w, h, d in [('wide', 980, 426, 2), ('mid', 700, 330, 2), ('small', 390, 300, 2.5)] for t, n in [('day', 0), ('night', 1)] for s, p in [('', 0), ('-done', 1)]]
jobs += [(f'rest-wide-{t}', dict(kind='footer', w=560, h=400, night=n, dpr=2)) for t, n in [('day', 0), ('night', 1)]]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 1200, 'height': 800}); g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_function('window.ready')
    for name, o in jobs:
        o['taps'] = 20; g.evaluate('o => frame(o)', o); data = g.evaluate("o => frame(o).then(() => new Promise((r) => document.querySelector('canvas').toBlob((b) => b.arrayBuffer().then((a) => r([...new Uint8Array(a)])))))", o)
        im = Image.open(io.BytesIO(bytes(data))); im.save(out / f'{name}.webp', quality=84, alpha_quality=90, method=6); print(name, im.size, (out / f'{name}.webp').stat().st_size // 1024, 'KB')
    b.close()
