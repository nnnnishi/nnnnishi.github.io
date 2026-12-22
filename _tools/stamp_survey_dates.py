#!/usr/bin/env python3
"""文献リストの更新日（_data/survey_*.yml の updated）を、main の履歴から求めて書き込む。

更新日は、次のどちらかが main に入った（PR ならマージされた）最後の日（日本時間）とする。
- _data/survey_<名前>.yml が変わった
- 解説ページ（misc/survey/<名前>/{papers,datasets}/*/index.html）が増えた
既存の解説ページのタグや見た目だけの変更は数えない。

公開のとき（.github/workflows/publish.yml）に実行し、結果は公開側にだけ反映する。
履歴が要るので、浅い clone では何もせずエラーにする。
使い方: python3 _tools/stamp_survey_dates.py            # 書き込む
        python3 _tools/stamp_survey_dates.py --dry-run  # 表示だけ
"""
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), *args], check=True, capture_output=True, text=True,
                          env={**os.environ, "TZ": "Asia/Tokyo"}).stdout.strip()


def last_date(diff_filter, *paths):
    """paths に diff_filter の変更が main に入った最後の日。なければ空文字列"""
    return git("log", "--first-parent", "-m", "--no-renames", f"--diff-filter={diff_filter}", "-1",
               "--date=format-local:%Y-%m-%d", "--format=%cd", "HEAD", "--", *paths)


def main():
    if git("rev-parse", "--is-shallow-repository") == "true":
        print("履歴が足りない（浅い clone）。fetch-depth: 0 で取得する")
        return 1
    dry = "--dry-run" in sys.argv[1:]
    for path in sorted(ROOT.glob("_data/survey_*.yml")):
        name = path.stem[len("survey_"):].replace("_", "-")
        date = max(last_date("AM", f"_data/{path.name}"),
                   last_date("A", *(f":(glob)misc/survey/{name}/{k}/*/index.html" for k in ("papers", "datasets"))))
        text = path.read_text(encoding="utf-8")
        new, n = re.subn(r'^updated: *"?([\d-]+)"?.*$', f'updated: "{date}"', text, count=1, flags=re.M)
        if not date or n != 1:
            print(f"{path.name}: 更新日を決められない")
            return 1
        old = re.search(r'^updated: *"?([\d-]+)', text, re.M).group(1)
        print(f"{name}: {old} → {date}")
        if not dry:
            path.write_text(new, encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
