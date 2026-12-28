"""Składa stronę w jeden plik HTML (CSS, JS i zdjęcia w środku) do prezentacji offline.
Użycie: python3 build-standalone.py [plik_wyjściowy.html]
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "budstol-standalone.html")
read = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()

html = read("index.html")
html = re.sub(r'<link rel="stylesheet" href="assets/css/main.css[^"]*"\s*/?>', lambda m: "<style>\n" + read("assets/css/main.css") + "\n</style>", html)
IMG = os.path.join(ROOT, "img")
imgs = {}
for d, _, files in sorted(os.walk(IMG)):
    for f in sorted(files):
        if f.endswith(".jpg"):
            path = os.path.join(d, f)
            key = os.path.relpath(path, IMG)[:-4].replace(os.sep, "/")
            imgs[key] = "data:image/jpeg;base64," + base64.b64encode(open(path, "rb").read()).decode()

def inline(m):
    js = read(m.group(1))
    if m.group(1).endswith("app.js"):
        js = re.sub(r'const I = \(n\) => "img/" \+ n \+ "\.jpg";', "const IMG = " + json.dumps(imgs) + ';\n  const I = (n) => IMG[n] || "";', js)
    return "<script>\n" + js.replace("</script", "<\\/script") + "\n</script>"

html = re.sub(r'<script src="([^"?]+)[^"]*"></script>', inline, html)
open(out, "w", encoding="utf-8").write(html)
print(out, round(len(html) / 1e6, 1), "MB")
