"""Export the LingT2I project page into the sczhang.com Jekyll repo.

HTML/CSS/JS go to <site>/lingt2i/. Images and data files go to
<site>/local-assets/<prefix with dashes>/ for upload to R2 (see the site's ASSETS.md),
and the page references them under https://assets.sczhang.com/<prefix>/.

Usage:
    python website/build_index.py
    python website/export_sczhang.py --site ../sczhang --prefix lingt2i-page/v1
"""
import argparse
import re
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--site", required=True, help="Path to the sczhang.com repository")
    parser.add_argument("--prefix", default="lingt2i-page/v1", help="R2 key prefix; use a new version for changed assets")
    parser.add_argument("--asset-host", default="https://assets.sczhang.com")
    args = parser.parse_args()

    site = Path(args.site).resolve()
    page_dir = site / "lingt2i"
    upload_dir = site / "local-assets" / args.prefix.replace("/", "-")
    base = f"{args.asset_host.rstrip('/')}/{args.prefix.strip('/')}"

    # 1) R2 payload: generated images, favicon and data files (icons are inlined into the HTML)
    if upload_dir.exists():
        shutil.rmtree(upload_dir)
    shutil.copytree(HERE / "assets" / "gen", upload_dir / "assets" / "gen")
    shutil.copy2(HERE / "assets" / "favicon.svg", upload_dir / "assets" / "favicon.svg")
    shutil.copytree(HERE / "data", upload_dir / "data")

    # 2) Page files in the site repo
    html = (HERE / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'(src|href|content)="(assets|data)/([^"?]+)(\?v=\d+)?"', lambda m: f'{m[1]}="{base}/{m[2]}/{m[3]}"', html)
    js = (HERE / "app.js").read_text(encoding="utf-8")
    js, n = re.subn(r'const ASSET = "assets/gen/";', f'const ASSET = "{base}/assets/gen/";', js)
    assert n == 1, "ASSET constant not found in app.js"

    page_dir.mkdir(parents=True, exist_ok=True)
    for name, text in [("index.html", html), ("app.js", js)]:
        with open(page_dir / name, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    shutil.copy2(HERE / "style.css", page_dir / "style.css")

    left = re.findall(r'(?:src|href|content)="(?:assets|data)/[^"]*"', html)
    files = sum(1 for p in upload_dir.rglob("*") if p.is_file())
    print(f"page   -> {page_dir}")
    print(f"upload -> {upload_dir}  ({files} files, R2 prefix {args.prefix})")
    print("unrewritten local refs:", left or "none")


if __name__ == "__main__":
    main()
