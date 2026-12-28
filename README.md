# 書架 英単語

市販の単語帳12冊の見出し語（重なりを除いて5,988語）をまとめた、自分用の英単語アプリ。
市販本の見出し語の並びを含むので、**このリポジトリは公開しない**。

- `index.html` `words.json` `aw/` `ae/` `op/` … アプリ本体。`python3 -m http.server` をこのフォルダで動かし、`http://localhost:8000` を開くと使える（ファイルを直接開いても動かない）
- 学習記録はブラウザに保存される。Claude のアーティファクト版とは記録がつながらない
- `tools/` … 元データと作り方。`build.py`（words.json）→ `pack.py`（音声）→ `ui.py`（index.html）。確認は `t2.js` `t3.js`
