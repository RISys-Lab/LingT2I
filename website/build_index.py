"""Render index.tpl.html into index.html, inlining the official arXiv / GitHub / Hugging Face icons."""
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ICONS = {"ARXIV": "arxiv", "GITHUB": "github", "HF": "huggingface"}


def icon(name):
    d = re.search(r'<path d="([^"]+)"', (HERE / "assets" / "icons" / f"{name}.svg").read_text(encoding="utf-8")).group(1)
    return f'<svg class="logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="{d}"/></svg>'


html = (HERE / "index.tpl.html").read_text(encoding="utf-8")
for key, name in ICONS.items():
    html = html.replace("{" + key + "}", icon(name))
with open(HERE / "index.html", "w", encoding="utf-8", newline="\n") as f:
    f.write(html)
print("index.html written")
