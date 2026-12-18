# 作業のルール

- このサイトの更新は、作業用の非公開リポジトリ `nnnnishi/nnnnishi.github.io-work`（ローカルでは `~/codes/nnnnishi.github.io-work`）でだけ行う。
- 公開用の `nnnnishi/nnnnishi.github.io` には直接 commit・push しない。クラウドのセッションでそちらを開いていても、変更は `-work` 側で行う。
- `-work` では作業ブランチを切って PR を作り、main にマージする。main への push で `.github/workflows/publish.yml` が公開リポジトリに反映する。
- 詳しくは `README.md`（`-work` 側）を見る。
