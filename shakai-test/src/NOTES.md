# ポケモン社会（歴史モンスターバトル）ジムリーダー版 2026-12-06
- ソース /home/claude/v2：gymart.js（人物11人＋主人公＋地図 mapSvg）、app.js（GYMS/CHAMP、stage、battle、travel、openMap ほか）、head.html（s-map と CSS）、build.py（gymart.js を追加）
- バックアップ app.bak7.js / head.bak7.html。push ad0e85b
- テスト /home/claude/gt：g1.py（土台）、t_a.py（引きつぎ＋1しゅうジム戦）、t_b.py（負け・野生・10こめ・チャンピオン・エンディング・新規）、t_w.py（折り返し）、e2k2.py（じゅくテキスト 5/5）
- 保存データ：S.course[k].gym（0〜2）, .rot, S.pos, S.gymIntro, S.champ, S.champD。nushi は残すが使わない
- HP：ふつう 450+25×lvl、レア 560+20×lvl、リーダー 600/620、チャンピオン 640
- 残り：理科クエストの地図の作り直し（見積もり済み 3〜4時間、OK待ち→「その前に社会」と言われた）

# 2026-12-10 問題ごとの記録を自動に
- tableRows() を新しい10列に（社会 v2/app.js → build、理科は repo の rika-quest/index.html を直接パッチ）。push ace0698
- 注意：理科クエストは別セッション（…RmZscRa91mpLYBp）が repo の index.html を直接なおしている（ver 2.1）。/home/claude/rika の core.js などは古い。理科を直すときは repo の index.html が正
- シート：「佑莉の問題」「佑莉（理科）の問題」を新しい見出し・書式・フィルタ・条件つき書式（×2回以上）に。12-7の写しタブ2つは削除。れんしゅう記録の秒数(H列)は非表示
- 設計図：佑莉 2026-12-10（PDF 1nYhW0lj…／HTML 1qtRLDWD…）、理科クエスト 2026-12-10（PDF 1rfQFNz2…／HTML 17H2F18K…）。前の版は 旧_ にして 旧_バックアップへ
- テスト：/home/claude/tb/t.py（本物データで tableRows と pushSave の中身）

# 2026-12-12 進化（64体）
- /home/claude/v2/evo.js（進化後の絵 64体、id＝もとのid＋'2'。build.py で gymart.js の次に入れる）。app.js：EVO（名前・ずかん説明）→ MON に足す、evoOf/baseOf/isEvo、EVO_NEED={c:2,r:1,b:2}、REM=3（さいせんまでの勝ち数）、remZ/remWait、wildPick(sg,flute)（未進化を85%でねらう・ふつう2：レア1）、stgPick（未進化が残るステージ優先）、battle の進化チェック（けいけんちの後）、ずかん（▼しんかしたすがた の行）、zDetail、gymInfo、openCourse
- バックアップ app.bak10.js / mons.bak10.js。push 52da42d
- テスト /home/claude/ev：t1.py（そろい）、t1c.py（日数シミュレーション）、t2.py（本物のバトルで進化・さいせん・進化後リーダー・やせい進化形）、t3.py（折り返し 412は0件）、chart.py（しんか一覧の画像）
- 注意：pg.evaluate は Promise を待つ。battle を走らせるときは式の最後に ;0 をつける
- 設計図：佑莉 2026-12-12（PDF 15GqzztX…／HTML 1f2ngNgc…）。6章の箇条書きに1項目足しただけ

# 2026-12-14 とっくん道場（社会）
- /home/claude/v2/dojoart.js（師範38人：ART.dj_<道場id>、person()＋dH部品）、dojo.js（分け方 djClassify／DJ_KE＝k番号→時代、DOJOS、djMap/djStat/djScan/djMiss/djPick/djRun/djResult、画面 openDojo/drawDojo/drawDjScore/djOpen/djCert）。build.py で evo.js の次に入れる（app.js より前）
- 分け方の作業場 /home/claude/dj（dojocls.js が元、run.js＋a1〜a3.js で node 検証、sheet.json＝12/14の問題シート）。dojocls.js を直したら dojo.js の先頭部分も差しかえること
- app.js の変更：goHome で djHome()、homeLines に挑戦状、battle の×で djMiss(q)、showResult で rBack を戻す、normS で S.dojo。head.html：#hDojo ボタン、#s-dojo、#rBack、CSS（.dj*）、.room の max-height 122px
- 保存：S.dojo[id]={s,tk,n,bo,bt,bc,hs,cd,ch,cw,lost,df}、S.djCert[g]。挑戦状＝★1以上で、塾問題数が増えた(tk)／×(djMiss)／cd から10日
- バックアップ app.bak11.js gymart.bak11.js head.bak11.html。push bec9161。テスト /home/claude/dt（td1.py 通し、td2.py 画面幅・折り返し、chart.py 師範一覧）
- 設計図：佑莉 2026-12-14（PDF 1yvaAKMf…／HTML 1D_Meo57…）。他セッションの 12/14 版（やり直しテストの頭の1行）を元に追記

# 2026-12-14 不具合：地図の問題に ジムの地図が出る
- 原因：geo.js の mapSvg(name)（問題の地図）と、12/06 に足した gymart.js の mapSvg(o)（ジムの地図）が同名で、後ろが勝っていた。12/06 13:44(JST) の公開から、ぼうけんでも地図問題の図がジム地図になっていた（記録上の被害は 12/13 筑後川の×1回だけ）
- 直し：gymart.js を gymMapSvg に改名（app.js mapHtml も）。確認 /home/claude/dt/td3.py（図つき266問の図・道場での表示・ジム地図）
- 教訓：ビルドは1つの script に連結するので、ファイルを足したら「同じ名前のトップレベル定義がないか」を必ず調べる（NOTES の python 片で可）。にせ音声のテストは図が違っても通るので、図つき問題は画面を見る

# 2026-12-14 この問題を除外（社会・理科）
- 社会（/home/claude/v2）：app.js 冒頭ブロック（QSALL・canEx・exApply・exAdd・exDel・missChoice・exAsk・exCell・exList）。S.ex={id:日付}。QS＝QSALL から除外を引いたもの（自動の何世紀/何時代は親と一緒）。useRows と normS で exApply。battle と djRun の×で missChoice、結果表に exCell、せっていに exNote＋exList。バックアップ app.bak12.js dojo.bak12.js head.bak12.html
- 理科（repo の rika-quest/index.html を直接パッチ。控え /home/claude/rika/index.bak_1214.html）：normS() の直前に同じブロック、recheck() を書きかえ（声でない×でも canEx なら「つぎへ／この問題を除外」を出す）、battle 本体・やりなおしで r.ex を continue、けっか表に exb、settings() に一覧。ver 2.2
- テスト：社会 /home/claude/dt/te1.py（ぼうけん・表・塾問題・出題・道場・一覧・読みなおし）te2.py（3ボタンの幅）、理科 /home/claude/rt/tr1.py。push ec61f6f
- 設計図：佑莉 2026-12-14（PDF 1K6OXtlr…／HTML 1A14e8VG…）、理科クエスト 2026-12-14（PDF 16XPGwF5…／HTML 1gORAjji…、2ページに収めるため 9.2pt・行間1.37）

## 理科クエスト：はかせの研究所（2026-12-14、ver 2.3、commit 937ea1c・9b4ea3a）
- rika-quest/index.html の「// ---------- はかせの研究所」ブロック（はじまりの直前）。元ファイル：/home/claude/rl/lab_main.js・labcls.js・docs.json（絵は doc.py → tools/doc.py にも置いた）。
- 10研究室 LABS（plant/animal/body/sunmoon/star/weather/earth/solution/gas/heat）。ふり分け labOf(q)：最初に作った問題は番号（LAB_ID）、塾の問題はことば（LAB_KW）。body は b07＋b09（けんび鏡）なので表示名「人の体・けんび鏡」。
- S.lab[id]={s,tk,n,bo,bt,cd,ch,cw,lost,df,ms}、S.labCert[f]。labEvil(id)=!(s>=1)||ch。7問で その場で 変身（freeNow）。また あやつられる：新しい塾問題(tk)／10日(cd)／×3問(ms、mark()→labMiss、ぼうけんの×も)／いい はかせとの研究で 7問みまん。
- 記録の kind：'とっくん'／'とっくん（はかせを たすける）'／'とっくん（にがて）'。Apps Script・シートは 変えていない。
- テスト：/home/claude/rt/tr2.py（通し）、tr3.py（画面写真 412・360）、tr4.py。.scr に fadein があるので 画面写真は render の 0.5秒後に とる。
- 設計図：rikaq_1214c.html（3ページ。8章が研究所）。Drive：PDF （IDは省略）、HTML （IDは省略）。

## 理科クエスト：最初の画面の作りかえ（2026-12-14、ver 2.4、commit 32929c2）
- goHome()：大きな「ぼうけんに 出る」（.btn.go）＋2列6タイル（.tiles/.tile）。hub(k)（HUBS: world/shop/pals）＝まとめ画面。`back` は goBack()（HUB があれば hub へ、なければ町へ）。goHome・startSet・labHome で HUB=null。
- つよさ（HP ほか）は records() の先頭へ。
- 研究所：labHome()＝分野カード3つ（.lfc）→ labField(f)＝研究室2列（.tile.lcard）→ labOpen(id)。もどり先は labField。にがてベスト3は やめて「にがて あり」の印。
- 高さ：412×780 で町は 738px（おさまる）。360×640 では 703px（少しスクロール）。大魔王ボタンが出ると +76px。
- テスト：/home/claude/rt/tu1.py（画面写真・もどる先）、tu2.py（ぼうけんボタン→ものがたり→出発→たたかい）、tr2.py・tr1.py も OK。
- 設計図：rikaq_1214d.html（9章「画面の つくり」）。Drive：PDF （IDは省略）、HTML （IDは省略）。

## ポケモン社会：歩ける世界 第1段（2026-12-19）
- 元ファイル：/home/claude/v2/wart.js（絵：タイル・たてもの・ちびキャラ wChar・W_LOOK）、world.js（しくみ：W、wBuild/wLoad/wStep/wClick/wAct/wSay/wAsk/wWild/wGym/wDraw）、wmaps.js（WMAPS：town・g1・h1・h2・h3・p1 と せりふ）。build.py は dojo.js の あとに この3つを 足す。バックアップ：app.bak13.js・head.bak13.html・build.bak13.py。
- 入口：へやの とびら（hs.go）→ wEnter()。前の go()（地図＋10問セット）は 入口から 外しただけで 残してある（古いテストは t_a2.py・t_b2.py・te1b.py のように go() を 直接 よぶ）。
- battle() に use.w={eid,qs,due,last} を 足した（3問バトル。maxHp は 問題数に 合わせて ちぢめる。やりなおしは 1回だけ。last のときだけ S.days++・st.since++・st.rot++）。ジムは 前の battle() を そのまま。
- ask()：話している間は 時間切れに しない（lastH、最大+3秒）。battle() の本番：聞こえたのに 時間切れ → 「もういちど！」で 1回だけ 言い直し（○なら t=5秒）。3回以上×の問題は rc.due=+3日。
- goHome() の先頭で wBack()（W.on&&W.ret なら 世界へ もどる）。show() で #app.wide（世界と、世界からの バトル。はば760以上）。
- 保存：S.w={m,x,y,d,intro,ch:{地図:日付}}。Apps Script 変更なし。
- テスト：/home/claude/wt/w1.py（地図の検証＋写真）、w2.py（通し：歩く・話す・クリック・とびら・3問×3・ジム・メニュー）、w3.py（たからばこ・ふえ・速さ・汽車・スマホ）、w4.py。1コマ 4ms（1280×720）。
- 地図を 足すとき：wmaps.js に rows（全行 同じ長さ）・lg・signs・npcs・warps。w1.py の検証で「行けない」が 出ないこと。たてものの 印の位置＝入口（下のはしの まん中。はばが 偶数なら 左がわ）。
- まだ：手持ち6ぴき、道の人との勝負（塾の問題）、ライバル戦、ステージごとの地図、チャンピオンへの道、演出の強化（第2・3段）。

## ポケモン社会：まず1しゅう＋歩ける世界 第2段（2026-12-19）
- wEnter()：dayN()<seq().length なら go()（前の 10問×5セット）。へやの とびらの 文言も 切りかえ。バトル画面は はば760以上で いつも wide。
- 地図11まい：A（sec:0）g1/h1/h2/h3/p1、B（sec:1）g2/h1b/h2b/h3b/p1b。A の 東の出口は warps の 7こめ need=1（バッジ1こ）。wLive()＝その地図に モンスターが 出るか（gn>=GYMN か sec===gn）。wGymState(k,sec)＝go/wait/done/lock。
- トレーナー：npcs の 8こめ {tr:id,pre,win,lose}。wSight()（向きの先 3マス）→ wTrainer()。battle() の use.w.tr（つかまえない・+40exp）。S.w.tr[id]=日付。4問（のこり5問以下なら ぜんぶ）。
- ライバル：{rival:1} → wRival()：にがて5問、use.w.free（道の進みに 数えない）。リーグ案内人：{champ:1} → wLeague() → champRun()。
- wAskN（3つ以上の えらび）、wGate2（とびら・えき：バッジ後は おくの道も えらべる）。
- バックアップ：*.bak14.*。テスト：/home/claude/wt/w6.py（1しゅうの決まり・関所・トレーナー・ライバル・えらび・案内人）。w1.py の page() は S.days を 5 に して 入る（window.__nolap で 止められる）。
- 設計図：yuri_1219b.html。

## ポケモン社会：きょうの旅・聞きとり（2026-12-26）
- 元ファイルは Git の shakai-test/src に（/home/claude/v2/sync_src.sh で うつす。公開の index.html も ここで 置く）。子どもの記録・問題シートの写しは 入れない。
- きょうの旅：wEnter() は いつも 世界へ（前の go() の 10問×5セットは 入口なし）。S.w.lap={d,c:{道:答えた数},done,told}。wNeed(k)=seq() に 出る回数×10。wOpenNow(k)＝旅の途中は すんだ道に モンスター・トレーナーが 出ない。旅の途中の バトルは 5問（おわると 3問／トレーナー4問）。wLapAdd(k,n,msg)：野生・トレーナー・ジム戦（+10）で 数える。クリアで exp+100 と どうぐ。
- 聞きとり：alias.js の ALIAS[問題ID]=[言い方…]（sheetRows で acc に 足す）。作り方：src/tools の mine.py（記録から 拾う）→ plan.py（同じ読みを 足す）→ gen_alias.py（社会だけ・かぶりと めずらしい読みを 外す）。pykakasi を 使う。理科の行と 問題シートは さわっていない。
- テスト：/home/claude/wt/w7.py（きょうの旅）、w8.py（聞きとり）。バックアップ *.bak15.*。

## ポケモン社会：手持ち6ぴきと 育成・たたかいの 追加（2026-12-26）
- team.js：S.team（'P'＝あいぼう、ほかは つかまえた id。'P' は はずせない）、S.mx[id].e（けいけんち。レベル＝1+√(e/6)、正解 +10・きゅうしょ +15）、S.hp[id]（のこり。さいだい＝3+Lv/8。まちがい 1回で -1、「いまのは正解」・除外は もどす）、tCourse（つかまえた道）。teamOpen()＝てもちの画面（#s-team）。名前の注意：tOpen は app.js に 前から ある（じゅく問題用）。
- battle()：cur（いまの手持ち）・showMine・sendOut・switchMenu。ダメージ ×(0.9+Lv/100)×（とくい 1.2）×（ぜんいん たおれたら 0.7）。たおれたら つぎへ 自動で 交代。#cmd の「いれかえ」「どうぐ」は つぎの 問題の 前に きく。はじめて つかまえたら 手持ちへ（6ぴき未満）。
- 回復：町の地図に 入ると ぜんいん 回復（wLoad）。日が かわっても 回復。
- cry(id)：鳴き声。世界の つれ歩きは 手持ちの せんとう。メニューに「てもち」（W_MENU の 先頭。番号が 1つ ずれた）。
- テスト：/home/claude/wt/w9.py。バックアップ *.bak16.*。

## 2026-12-26（その2） 世界を広げる・ものがたり・集める楽しさ（⑤⑥⑦）
- **道の とちゅうの 町（5つ）**：A地図の 東の出口 → 町 → B地図。tg シナノの宿／th1 アスカの里／th2 サカイの港町／th3 ヨコハマの港／tp カスミガセキ。`wTown()`（wmaps.js）が 同じ形の地図 `W_TOWN_ROWS` から作る。やすみ処・おみせ・民家3けん・どうくつ・こまった人。
- **たてものの 中**：`inside:1` の地図（in_rest／in_shop／in_house）。`wInto(to,slot,x,y)` で入り、`S.w.back` に もどる場所を おぼえる。出口は ゆかの「m」（どうくつは「e」）。民家の人は `W_HOUSE[町][a/b/c]`、c の家は 1日1回 おにぎりを くれる。
- **お金**：`S.yen`（はじめ 500円）。野生に かつ 30＋正解×10、トレーナー 200、ジム 500、まけても 正解×5。おみせ `wShop()`：おにぎり120／まが玉250／ふえ300、ふく300・ぼうし500。ハカタの町には 行商人。
- **げんきの おにぎり**（`S.items.heal`）：手持ち全員の HP回復。たたかい中の「どうぐ」と、メニューの「どうぐ」で使える。
- **回復**：自動で回復するのは ハカタの町（`home:1`）だけ。とちゅうの町は やすみ処（無料）。
- **どうくつ**（cv_g／cv_h1／cv_h2／cv_h3／cv_p）：`cave:1,dark:1,inside:1,course,sec:1`。じゃり（g）の上に モンスター、35%で レア。おくの たからばこは 1日1回 300円（40%で どうぐも）。くらがりは wDraw の `def.dark`。
- **ものがたり**（story.js、`S.st`）：ハカセ（ハカタの町）→ 各どうくつの ワスレ団したっぱ 5人（その道の にがて 5問、`stPick`）→ ハカタの町の「？？？」＝アジト（ajito、きょうの旅の後だけ）→ かんぶ2人（にがて5問ずつ）→ ボスのレーテ（10問）→ でんせつの オモイカネが なかまに。進み具合は メニュー「ものがたり」。まけても 何度でも やり直せる。
- **新しい絵**：モヤモン・ワスレオウ・オモイカネ（mons.js）、人の見た目 dan／kanbu／boss／hakase、どうくつの入口・水晶・カウンター・たな・ベッド・つくえ・はち植え（wart.js）。
- **色ちがい**：野生の 1/16（ふえは 1/4）。`SHINY` の色フィルターで えがく。つかまえると `S.shiny[id]`、+300円、ずかんに 🌈。ずかんの くわしい画面で「色ちがいの すがたで つれて行く」を 切りかえ（`S.shOn`）。
- **きせかえ**：`W_WEAR`、`S.own`／`S.wear`、`wHero()`。メニュー「きせかえ」。歩く世界の 主人公だけ（へやの絵は そのまま）。
- **メニューの ならび**：0てもち 1ずかん 2バッジ 3ジムマップ 4道場 5ミッション 6どうぐ 7きろく 8せってい 9へやへ 10ものがたり 11きせかえ 12とじる。
- **テスト**：w10（町・やすみ処・民家・おにぎり）、w10b（おみせ）、w11（どうくつ）、w12（ものがたり 通し）、w12b（まけた時）、w14（色ちがい・きせかえ）。テストでは `window.__shiny=1e-9` で 色ちがいを 止めている（w1.page）。
- **気をつける**：story.js は wmaps.js の後・app.js の前。wmaps.js の 上から実行される所で 使う定数（W_FORGET など）は wmaps.js に置く。

## 2026-12-26（その3） 毎日 まず5セット → それから 世界へ
- へやの とびら（`wEnter()`）：`wFirstDone()`＝`dayN()>=seq().length` に なるまでは `go()`（地図を見て進む 10問セット）へ。ラベルは「はじめる ▶ きょう n/5」。おわると「そとへ ▶ 歩いて ぼうけん」。
- `wTripDone()` は `wFirstDone()` なら いつも true（世界の中の「きょうの旅」は 出ない。コードは 残してある）。左上の `#wTrip` は かくす。
- 世界に いる間に 日づけが 変わったら（wUpdate で 1/4秒ごとに 見る）、ひとこと 出して へやへ もどす。
- テスト：w16（とびら → 5セット → 世界 → つぎの日）。w7（きょうの旅）は 使わなくなったので w7.old に。

## 2027-01-01：マイクを断られたとき・記録の二重（社会と理科 共通）
- **答える時間**：iPad だけ 8秒にしたが、2027-01-02 に 久野さんの希望で 5秒へ もどした（全端末 5秒。勝手に のばさない）。`IOS`（`maxTouchPoints>1` で iPad を見分ける）は マイクの案内文だけに 使う。
- **マイクを断られたとき**：「声を使わない」（S.manual）には さわらない。`MICOFF`（ページを開いている間だけの変数）に わけを入れ、同じ問題を「自分で ○×」で出しなおす（×は つけない）。開きなおすか「マイクのテスト」が通ると声に もどる。
- **れんしゅう記録の二重**：原因は「Google が書きこんだあと、返事が来る前に ページを閉じる」と、つぎに開いたとき同じ分を もう一度 送っていたこと。
  - 送るのは1つずつ（`PQ`）。送りはじめに しるし `SENT`、返事が来たら消す。
  - 記録の中に `logSent[端末の番号]`＝書きこみずみの さいごの時刻 を入れて送る。しるしが のこっていたら、送る前に Google の記録を読み、もう入っている分を のぞく。まだ入っていなければ 40秒まで待ってから 送りなおす（記録を失うより 二重のほうを えらぶ）。
  - GAS（code.gs）は 変えていない。
- 試験：`tests/dup.py`（二重）、`tests/e2e_mic.py`（秒数・マイク）、`tests/keep.py`（新旧の版で記録が変わらない）。どれも にせの Google を使い、本物の記録には さわらない。`/tmp/old` に前の版を置き、8941 で、いまの版を 8940 で `python3 -m http.server`。
- もどすとき：直す前は 8d07722。
