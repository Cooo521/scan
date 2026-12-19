# 理科クエストの 絵を 作る道具

ゲーム本体は `../index.html` 1つだけです。ここにあるのは、その中に うめこむ絵を 作るための Python プログラムです（ゲームを 遊ぶのには 使いません）。

- `mapgen.py`：ワールドマップ（サイエンシアの ちず）を えがく。地図の絵 `map_w_new.png` と、場所・道のデータ `mapdata.json` が できる。
- `sprgen.py`：そうびの絵（主人公に かさねる 48×48 の絵）を えがく。もとの絵は `index.html` の `SPR` から `spr/` に 取り出しておく。
- `doc.py`：はかせの研究所の はかせ 10人の絵（48×48）を えがく。1人につき「いい はかせ（`dr_`＋研究室のID）」と「大魔王に あやつられた はかせ（`dre_`＋研究室のID）」の 2まい。できた `docs.json` を、`index.html` の「はかせの研究所」の ところの `Object.assign(SPR,{…})` に 入れる。

できた絵は、`index.html` の `const SPR={…}` に 入れます（地図は `map_w`、そうびは `p_` ＋ そうびのID）。場所と道は `const POS=…,ROADS=…` に 入れます。

## 歩ける世界（ver 3.0〜）

- `mapkit.py`＋`maps.py`：歩く地図 11まい（はじまりの町・9つの エリア・うちゅうの はて）を 作る。地図の絵 `out/wm_◯◯.png` と、通れる場所・置いてある物・理科メモの データ `out/world.json` が いっしょに できる。作るときに「ぜんぶの 物に 歩いて とどくか」を 自動で たしかめる。
- `chars.py`：歩くキャラクター（16×22。主人公の ふく 11しゅるい `ow_a◯`、ぼうし 8しゅるい `ow_h◯`、町の人 `ow_n_◯◯`）を 作る。
- `embed_world.py`：`out/` の 絵と `world.json` を、`../index.html` の `SPR` と `const WD=` に 入れなおす。
- `sekkeizu.py`：設計図（HTML）を 作る。PDF は、できた HTML を Chrome で A4 に 印刷する。

地図を 直す 手順：`python3 maps.py` → `python3 embed_world.py`。歩く しくみ（キーボード・会話・まものとの 出会い・天気）は、`index.html` の「歩く世界」の ところに ある。
