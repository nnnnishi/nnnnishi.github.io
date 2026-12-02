#!/usr/bin/env python3
"""文献リストのデータ（_data/survey_*.yml）の値を検査する。

使い方: python3 _tools/check_survey.py _data/survey_budget_uplift.yml [ほかの yml ...]
PyYAML が必要。問題があれば一覧を出して終了コード 1 で終わる。
フォルダ名が _ で始まるので、Jekyll の公開対象には入らない。
"""
import sys
import yaml

ALLOWED = {
    "status": {"", "査読つき", "採録決定", "ワークショップ", "プレプリント", "学位論文", "国内発表"},
    "estimand": {"", "効果", "効果とコスト", "反応の水準", "比", "順位", "方策", "価値関数", "なし"},
    "budget": {"", "総額", "人数・割合", "率", "ほかの資源", "なし"},
    "setting": {"", "一括", "逐次"},
    "needs": {"", "RCT", "観察データ", "RCT と観察データ", "どちらも可", "配りながら学習"},
    "theory": {"", "あり"},
    "evidence": {"", "本番 A/B", "実データ", "半合成", "合成"},
}
REQUIRED = ["title", "authors", "year", "venue", "short", "category", "note", "status"]


def key(p):
    return p.get("explainer") or p.get("id")


def main(path):
    d = yaml.safe_load(open(path, encoding="utf-8"))
    errs = []
    cats = {c["id"]: c for c in d["categories"]}
    subs = {c["id"]: {s["id"] for s in c.get("subs", [])} for c in d["categories"]}
    datasets = {x.get("key") or x.get("explainer") for x in d.get("datasets", [])}
    groups = {g["id"] for g in d.get("category_groups", [])}
    for c in d["categories"]:
        if groups and c.get("group") not in groups:
            errs.append(f"categories の {c['id']}: group が category_groups にない: {c.get('group')!r}")
    for f in d.get("filters", []) + d.get("extra_columns", []):
        if not any(f["field"] in p for p in d["papers"]):
            errs.append(f"filters / extra_columns の field がどの論文にもない: {f['field']}")
    for srt in d.get("sorts", []):
        if srt["filter"] not in {f["id"] for f in d.get("filters", [])}:
            errs.append(f"sorts の filter が filters にない: {srt['filter']}")
    papers = d["papers"]
    keys = [key(p) for p in papers]
    # 値の候補を検査するのは、「列を追加」（extra_columns）に出している項目だけ（同じ名前の自由記述の項目を持つリストがあるため）
    checked = {x["field"] for x in d.get("extra_columns", [])} | {"status"}

    for k in set(keys):
        if k is None or keys.count(k) > 1:
            errs.append(f"explainer / id がないか重複している: {k}")
    for p in papers:
        k = key(p)
        for f in REQUIRED:
            if f not in p:
                errs.append(f"{k}: {f} がない")
        for f, ok in ALLOWED.items():
            if f in checked and f in p and p[f] not in ok:
                errs.append(f"{k}: {f} の値が候補にない: {p[f]!r}")
        if p.get("category") not in cats:
            errs.append(f"{k}: category が categories にない: {p.get('category')!r}")
        elif subs[p["category"]]:
            if p.get("sub") not in subs[p["category"]]:
                errs.append(f"{k}: sub が {p['category']} の subs にない: {p.get('sub')!r}")
        elif p.get("sub"):
            errs.append(f"{k}: {p['category']} には subs がないのに sub がある")
        for x in p.get("datasets") or []:
            if x not in datasets:
                errs.append(f"{k}: datasets の値が datasets の key / explainer にない: {x!r}")
        if p.get("first_year") and p["first_year"] >= p["year"]:
            errs.append(f"{k}: first_year は year より早い年だけ書く")
        if "star" in p and p["star"] is not True:
            errs.append(f"{k}: star は true だけ書く（付けない論文には項目を書かない）")

    stars = [p for p in papers if p.get("star")]
    for lane in d.get("lineage_lanes", []):
        if lane not in cats:
            errs.append(f"lineage_lanes に categories にない id がある: {lane}")
    for c in cats:
        if c not in d.get("lineage_lanes", []):
            errs.append(f"categories の {c} が lineage_lanes にない（図に出ない）")
    for e in d.get("lineage", []):
        for end in ("from", "to"):
            if e[end] not in keys:
                errs.append(f"lineage の {end} が papers にない: {e[end]}")

    blanks = {f: sum(1 for p in papers if p.get(f, "") == "") for f in ALLOWED if f in checked}
    print(f"{path}: 論文 {len(papers)} 本、★ {len(stars)} 本")
    print("空欄の本数: " + "、".join(f"{f} {n}" for f, n in blanks.items()))
    if errs:
        print(f"問題 {len(errs)} 件:")
        for e in errs:
            print("  - " + e)
        return 1
    print("問題なし")
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    sys.exit(max(main(p) for p in sys.argv[1:]))
