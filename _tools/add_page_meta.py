#!/usr/bin/env python3
"""解説ページ（misc/survey/*/{papers,datasets}/*/index.html）の <head> に、canonical と SNS 用のメタ情報を足す。

足りないタグだけを meta description の直後に入れるので、何度実行しても同じ結果になる。
題名と説明は各ページの <title> と meta description から取る。解説ページを追加したら実行する。

使い方: python3 _tools/add_page_meta.py          # 足りないページに書き込む
        python3 _tools/add_page_meta.py --check  # 書き込まず、足りないページがあれば一覧を出して終了コード 1
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://nnnnishi.github.io"
IMAGE = f"{SITE}/assets/og-image.png"


def tags(page_url, title, desc):
    """(すでにあるかを調べる文字列, 入れるタグ) の並び"""
    return [
        ('rel="canonical"', f'<link rel="canonical" href="{page_url}">'),
        ('property="og:type"', '<meta property="og:type" content="article">'),
        ('property="og:title"', f'<meta property="og:title" content="{title}">'),
        ('property="og:description"', f'<meta property="og:description" content="{desc}">'),
        ('property="og:url"', f'<meta property="og:url" content="{page_url}">'),
        ('property="og:image"', f'<meta property="og:image" content="{IMAGE}">'),
        ('name="twitter:card"', '<meta name="twitter:card" content="summary_large_image">'),
    ]


def main():
    check = "--check" in sys.argv[1:]
    changed, errors = [], []
    pages = sorted(p for kind in ("papers", "datasets") for p in ROOT.glob(f"misc/survey/*/{kind}/*/index.html"))
    for path in pages:
        rel = path.relative_to(ROOT)
        text = path.read_bytes().decode("utf-8")
        title = re.search(r"<title>(.*?)</title>", text, re.S)
        desc = re.search(r'<meta name="description" content="([^"]*)">', text)
        if not title or not desc:
            errors.append(f"{rel}: <title> か meta description が見つからない")
            continue
        url = f"{SITE}/{rel.parent.as_posix()}/"
        title_attr = title.group(1).strip().replace('"', "&quot;")
        missing = [t for key, t in tags(url, title_attr, desc.group(1)) if key not in text]
        if not missing:
            continue
        changed.append(rel)
        if not check:
            pos = desc.end()
            path.write_bytes((text[:pos] + "\n" + "\n".join(missing) + text[pos:]).encode("utf-8"))
    for e in errors:
        print(e)
    if check:
        for rel in changed:
            print(f"{rel}: メタ情報が足りない")
    print(f"{len(pages)} ページ中 {len(changed)} ページ{'に不足あり' if check else 'に追記'}")
    return 1 if errors or (check and changed) else 0


if __name__ == "__main__":
    sys.exit(main())
