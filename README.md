# Naoki Nishimura's homepage

GitHub Pages（Jekyll）で公開する自己紹介サイト。業績は YAML で管理し、ページは自動生成される。

## リポジトリと公開の仕組み
| リポジトリ | 公開範囲 | 役割 |
|---|---|---|
| `nnnnishi/nnnnishi.github.io-work`（このリポジトリ） | 非公開 | 作業用。ブランチ・PR・マージはすべてここで行う |
| `nnnnishi/nnnnishi.github.io` | 公開 | 公開用。GitHub Pages が main の `/` からビルドする。**直接 push しない** |

- このリポジトリの main に push（PR のマージを含む）すると、`.github/workflows/publish.yml` が動き、内容を公開リポジトリに「Publish YYYY-MM-DD (work@<sha>)」の1コミットとして反映する。作業の履歴・ブランチ・PR は公開されない。
- 反映の前に `_tools/check_survey.py` と Jekyll のビルドを通す。失敗したら公開しない。
- 公開しないファイル・フォルダ（下書きなど）は `.publishignore` に書く。`.github/` と `.publishignore` 自体は常に公開しない。
- 公開リポジトリへの書き込みには Deploy key を使う（公開リポジトリの Deploy keys に公開鍵、このリポジトリの Actions secret `PUBLIC_DEPLOY_KEY` に秘密鍵）。
- 手動で反映し直すときは、Actions の「Publish to nnnnishi.github.io」を Run workflow で実行する。

## ページ構成
| URL | ファイル | 中身 |
|---|---|---|
| `/` | `index.html` | Research Interests・News |
| `/publications/` | `publications/index.html` | 論文・記事・書籍・特許（全件） |
| `/talks/` | `talks/index.html` | 学会発表・招待講演（全件） |
| `/cv/` | `cv/index.html` | 所属・職歴・授業・学歴・受賞 |
| `/misc/` | `misc/index.html` | 文献リストなどの一覧（nav の Misc）。節を足して色々置く |
| `/misc/survey/budget-uplift/` | `misc/survey/budget-uplift/index.html` | 予算制約つきアップリフトの文献リスト。中身は `_data/survey_budget_uplift.yml`。解説ページは `papers/<slug>/` |
| `/misc/survey/optimal-tree/` | `misc/survey/optimal-tree/index.html` | 最適決定木の文献リスト。中身は `_data/survey_optimal_tree.yml`。解説ページは `papers/<slug>/` |
| `/misc/survey/pricing/` | `misc/survey/pricing/index.html` | 価格最適化の文献リスト。中身は `_data/survey_pricing.yml`。解説ページは `papers/<slug>/` |
| `/misc/survey/reciprocal-rec/` | `misc/survey/reciprocal-rec/index.html` | 双方向市場の推薦の文献リスト。中身は `_data/survey_reciprocal_rec.yml`。解説ページは `papers/<slug>/` |
| `/misc/survey/appointment-slot/` | `misc/survey/appointment-slot/index.html` | 予約枠の断片化と予約受付の文献リスト。中身は `_data/survey_appointment_slot.yml`。解説ページは `papers/<slug>/` |
| `/en/`, `/en/publications/`, `/en/talks/`, `/en/cv/`, `/en/misc/` | `en/**/index.html` | 英語版。中身は日本語版と同じ include と `_data` を使う（文献リストは日本語のみ） |
| （404） | `404.html` | 旧 URL `/survey/...` を `/misc/survey/...` に転送する |

共通のヘッダー・ナビ・フッターは `_layouts/default.html`、ナビの項目は `_config.yml` の `nav`。

## 英語版
- 英語のページは front matter に `lang: en` を書く。日本語版と英語版は `translation:` で互いの URL を指し、ヘッダーの切り替えボタンと `hreflang` はそこから作られる。
- 画面の固定文言（名前・肩書き・メニュー名など）は `_data/i18n.yml`。
- `_data/*.yml` の日本語の項目には `title_en`・`venue_en`・`place_en`（発表）、`award_en`（受賞）、`text_en`（News）、`period_en`・`org_en`・`role_en`・`name_en`（授業）、`points_en`・`label_en`（Research Interests）を書く。省略すると英語版にも日本語のまま出る。英訳した題名には英語版で "(in Japanese)" が付く。
- 共著者名のローマ字は `_data/names.yml`。日本語の名前を新しく書いたらここに1行足す。
- CV の所属・職歴・学歴は `cv/index.html` と `en/cv/index.html` を両方直す。

## 内容を追加・修正する
| 内容 | ファイル | メモ |
|---|---|---|
| 論文・記事・書籍・特許 | `_data/papers.yml` | `type` で分類。上から順に表示されるので新しいものを先頭に |
| 口頭発表・講演 | `_data/presentations.yml` | 共著も含めてすべて記載。`presenter` に発表者（○）、`scope: international/domestic`、依頼講演は `invited: true`。`date` (YYYY-MM) で自動ソート |
| 受賞 | `_data/awards.yml` | `date` で自動ソート |
| 授業 | `_data/teaching.yml` | 上から順に表示。`links` に年度ごとのシラバス |
| News | `_data/news.yml` | 新しいものを先頭に。トップには上から5件 |
| Research Interests | `_data/research.yml` | テーマ・例・代表的な成果 |
| 文献リストの系譜の図 | `_data/survey_*.yml`（budget-uplift・optimal-tree・pricing・reciprocal-rec・appointment-slot の5本とも同じ書き方） | 論文に `short`（図での呼び名）を付け、`lineage` に `from`・`to`・`kind`（`ext` か `base`）・`why` を1行足す。`from`・`to` は論文の `id`（`id` がなければ `explainer`。budget-uplift は解説のある論文を `explainer` で指し、ほかの4本は `id` で指す）。本文で確認できていない矢印は `guess: true`（pricing・reciprocal-rec・appointment-slot で「未確認」と表示）。レーンの並びは `lineage_lanes`、研究グループのボタンは `lineage_groups`（論文の `groups` に id を書く）。左端の列にまとめる年は `lineage_first_year`（省略時 2018） |
| 文献リストの系統の表・論文の表の操作・「公開データセットを使った実験」の表（5本共通） | `_data/survey_*.yml`・`_includes/survey_*.html` | 共通の部品は `_includes/survey_*.html`（系統の表、操作、行の属性、年のセル、追加の列、データセットの利用の表、スクリプト、CSS）。変えると5本すべてに効く。yml の書き方: 系統のグループは `category_groups` と `categories` の `group`（グループごとに表とボタンが分かれる）、下位分類は `categories` の `subs` と論文の `sub`。絞り込みは `filters`（`field` の値が `options` の `match` のどれかを含む論文を残す。`exact: true` は完全一致）、「列を追加」は `extra_columns`、年のほかの並べ替えは `sorts`。論文を足すときは `status`（会議・誌の名前から。判断できなければ `""`）を書き、arXiv の初版が掲載より前の年なら `first_year`、★ を付けるなら `star: true`。「公開データセットを使った実験」の表（いまは budget-uplift と optimal-tree）は、論文の `datasets` に `datasets` の `key`（なければ `explainer`）の値を書くと自動で作られる。budget-uplift だけ `estimand`・`budget`・`setting`・`needs`・`theory`・`evidence` も書く（値の候補は yml の冒頭のコメント）。書いたら `python3 _tools/check_survey.py _data/survey_*.yml` で値を検査する（PyYAML が要る） |
| 解説ページのティーザー | `misc/survey/assets/teaser-engine.js`（共通）・各ページの `assets/teaser-scenes.js` | 再生エンジンは全解説ページで1つを共有し、各ページは `../../../assets/teaser-engine.js` で読み込む。場面はページごとの `teaser-scenes.js` に書く。エンジンを変えると全ページに効く |
| 所属・職歴・学歴 | `cv/index.html` | 直接編集 |

自分の名前（太字にする表記）は `_config.yml` の `me` に列挙。`sitemap.xml` はビルド時に自動生成（nav の項目と `_config.yml` の `sitemap_extra`）。

## ローカル確認
```sh
./preview.sh   # → http://localhost:4000（ファイルを保存すると自動でリロード。_config.yml を変えたときは再起動）
```
