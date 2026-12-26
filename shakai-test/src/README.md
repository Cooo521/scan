# ポケモン社会（歴史モンスターバトル）の 元ファイル

公開している `../index.html` は、ここの ファイルを `build.py` で 1つに つなげたものです。

- 組み立て：このフォルダで `python3 build.py` → `index.html` が できる → `../index.html` に 上書き
- つなぐ順番：head.html → mapdata/jp.js → geo.js → logic.js → mons.js → gymart.js → evo.js → dojoart.js → dojo.js → wart.js → world.js → wmaps.js → app.js
- すべて 1つの `<script>` に 入るので、いちばん外がわの 名前（関数・const）が 重ならないこと
- `NOTES.md`：作業メモ（しくみ・注意点・テストの しかた）
- `tests/`：Playwright の テスト。子どもの 記録や 問題シートの 写しは 入れていない（作業場所の ファイルを 読む 形）ので、そのままでは 動きません

- story.js：ものがたり（ワスレ団・アジト・ボス・でんせつの モンスター）。wmaps.js の後、app.js の前に つなぐ。
- 2026-12-26：道の とちゅうの 町・たてものの中・お金と おみせ・どうくつ・ものがたり・色ちがい・きせかえを 追加。くわしくは NOTES.md。
