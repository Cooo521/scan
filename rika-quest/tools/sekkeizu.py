# 「理科クエスト 設計図」の HTML を 作る（PDF は、できた HTML を Chrome で A4 に 印刷する）
# 使い方：tools の中で maps.py と chars.py を 走らせたあと、python3 sekkeizu.py 2026-12-26
import json, re, base64, sys, io, os
from PIL import Image
DAY = sys.argv[1] if len(sys.argv) > 1 else '2026-12-26'
src = open('../index.html', encoding='utf-8').read()
SPR = json.loads([l for l in src.split('\n') if l.startswith('const SPR=')][0][len('const SPR='):].rstrip(';'))
for k, v in re.findall(r'"(dre?_[a-z]+)":\s*"(data:image/png;base64,[^"]+)"', src): SPR[k] = v
WD = json.load(open('out/world.json', encoding='utf-8'))
def uri_png(im):
    b = io.BytesIO(); im.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def thumb(name, w=300):
    im = Image.open('out/full_' + name + '.png').convert('RGB'); return uri_png(im.resize((w, im.height * w // im.width), Image.LANCZOS).quantize(96).convert('RGB'))
def sheet(key, z=3):
    im = Image.open(io.BytesIO(base64.b64decode(SPR[key].split(',')[1]))).convert('RGBA'); return uri_png(im.resize((im.width * z, im.height * z), Image.NEAREST))
titles = [(1, '見習い研究員'), (4, '助手'), (8, '研究員'), (12, '上級研究員'), (15, '主任研究員'), (18, '研究リーダー'), (22, 'はかせ'), (26, '名はかせ'), (30, '大はかせ'), (34, '天才はかせ'), (37, 'スーパーはかせ'), (40, 'ノーベルはかせ'), (45, 'うちゅうはかせ'), (50, 'でんせつの はかせ'), (60, 'サイエンスマスター'), (70, '理科の けんじゃ'), (80, '理科の ゆうしゃ'), (90, 'サイエンシアの えいゆう'), (99, '理科の 神さま')]
items = [('どうぐ（こうげき）', [('むしめがね', 2, 0), ('虫とりあみ', 3, 80), ('ピンセット', 5, 150), ('スポイト', 8, 400), ('試験管', 10, 600), ('アルコールランプ', 12, 800), ('岩石ハンマー', 14, 1100), ('けんび鏡', 17, 1400), ('丸底フラスコ', 20, 1800), ('天体ぼうえん鏡', 23, 2200), ('レーザー', 26, 2700), ('ロケット', 30, 3200), ('人工えい星', 36, 4500)]),
         ('ふく（まもり）', [('たいそう服', 1, 0), ('エプロン', 3, 120), ('レインコート', 5, 300), ('白衣', 7, 500), ('ぼうかん服', 9, 750), ('じょうぶな白衣', 11, 1000), ('せんすい服', 13, 1400), ('たんけん服', 16, 1800), ('たいねつ服', 20, 2400), ('宇宙服', 24, 3000), ('はかせの ガウン', 30, 4200)]),
         ('あたま（まもり）', [('リボン', 1, 60), ('むぎわらぼうし', 2, 100), ('安全ゴーグル', 5, 450), ('たんけんぼうし', 6, 650), ('ヘッドライト', 8, 900), ('ヘルメット', 12, 1500), ('宇宙ヘルメット', 16, 2400), ('はかせぼうし', 20, 3600)]),
         ('ほん（かしこさ）', [('じゆうちょう', 2, 100), ('かんさつノート', 4, 350), ('天気ずかん', 6, 500), ('こん虫ずかん', 7, 700), ('岩石ずかん', 9, 950), ('星座早見ばん', 10, 1200), ('人体ずかん', 12, 1600), ('元素の周期表', 14, 2000), ('宇宙ずかん', 18, 2800)])]
cons = [('⚡ ひっさつドリンク', 60, 'さいしょから ひっさつわざが 出せる（ゲージ満タンで開始）'), ('💣 ばくはつフラスコ', 80, 'はじめに てき全体へ ダメージ（120＋LV×6。たおしきりは しない）'), ('🍯 まものよせの みつ', 150, 'レアまものが かならず 出る（ボスの ときは 使わずに とっておく）。歩く画面では、もっていると レアまものが 見える形で 出る'), ('📖 けいけんちの しおり', 120, 'その回の けいけんちが 2ばい'), ('💰 こばんの おまもり', 100, 'その回の ゴールドが 2ばい'), ('🎵 なかまの ふえ', 100, '勝つと、まだ なかまでない まものが かならず なかまになる'), ('💧 まほうの 水', 90, '<span class="new">MPが 満タンに なる。MPが 8わり以上 のこっている ときは 使わずに とっておく</span>'), ('🧿 いのちの おまもり', 160, '<span class="new">主人公が たおれたとき、1回だけ HP半分で よみがえる。たおれなければ へらない</span>')]
labs = [('生物', '植物', 'ハナ', 'plant', 'b01〜b04：発芽・光合成・花・植物の なかま分け'), ('生物', '動物', 'ムシ', 'animal', 'b05・b06・b08：こん虫、メダカと たんじょう、季節と 生き物'), ('生物', '人の体・けんび鏡', 'カラダ', 'body', 'b07・b09：人の体、けんび鏡'),
        ('地学', '太陽と月', 'ソル', 'sunmoon', 'e01・e02：太陽の 動き、月の 満ち欠け'), ('地学', '星', 'ホシ', 'star', 'e03：星・星座'), ('地学', '天気', 'アメ', 'weather', 'e04：天気・前線・気温'), ('地学', '大地', 'イワ', 'earth', 'e05・e06：流れる水・地層・火山、地しん'),
        ('化学', '水よう液', 'リトマ', 'solution', 'c01・c02：もののとけ方、酸性・アルカリ性'), ('化学', '気体と燃え方', 'ホノオ', 'gas', 'c03・c04：気体、ものの 燃え方'), ('化学', '熱と器具', 'オンド', 'heat', 'c05〜c07：水の すがた、実験器具、重さ・金属')]
FX = {'world': '雲の かげ', 't1': '落ち葉', 't2': '雲の かげ', 't3': '火花', 'isle': '雲の かげ', 'town': '雲の かげ', 'b1': '落ち葉', 'b2': 'ちょうちょ・花粉', 'b3': 'まっくら（主人公の まわりだけ 明るい）', 'e1': '夜・星の またたき', 'e2': '雨・かみなり', 'e3': '火の粉', 'c1': 'あわ', 'c2': '火の粉', 'c3': '火花', 'maou': '星'}
def jsarr(name):
    i = src.index('const ' + name + '=['); j = src.index('].map(', i) if name == 'SPELLS' else src.index('];', i)
    return src[i:j]
SPL = re.findall(r"\['(\w+)','([^']+)',(\d+),'(\w+)',([\d.]+),(\d+|\['\w',\d\]),'\w+','([^']+)'\]", jsarr('SPELLS'))
JOBN = {'b': 'いきもの使い', 'e': '星よみ', 'c': 'れんきんじゅつし'}
KIND = {'one': 'てき 1ぴき', 'all': 'てき ぜんたい', 'heal': 'かいふく（ひとり）', 'healall': 'かいふく（ぜんいん）', 'rally': 'なかまが いっせいに', 'guard': 'まもり（3回ぶん 半分）', 'weak': 'てきの こうげき −3わり'}
def need(x): return 'レベル ' + x if x.isdigit() else JOBN[x[2]] + ' Lv' + x[5]
assert len(SPL) == 20, len(SPL)
sprows = lambda a: ''.join(f"<tr><td>{n}</td><td>{mp}</td><td>{KIND[k]}{'（いりょく ' + format(float(pw), 'g') + '）' if k in ('one', 'all') else ''}</td><td>{need(nd)}</td></tr>" for _, n, mp, k, pw, nd, d in a)
SONGS = [('town', '町・メニュー'), ('field', '大地のだんがい・（前からの）歩く曲'), ('forest', '植物の森・こん虫の原っぱ'), ('cave', 'ミクロのどうくつ'), ('night', '星ふる丘'), ('sea', 'あらしの海'), ('lab', '化学の 3エリア'), ('story', 'ものがたり'), ('battle', 'ふつうの たたかい（分野で 高さが かわる）'), ('boss', 'ボス'), ('maou', '大魔王・うちゅうの はて'), ('down', 'ぜんめつ')]
for k, _ in SONGS: assert re.search(r"\n " + k + r":\{bpm:", src), k
ACC = [('🍃 はっぱの おまもり', 'HP ＋15', 'みどりの村 300G'), ('🌰 どんぐりの うでわ', 'まもり ＋6', 'みどりの村 450G'), ('🐞 てんとう虫の ブローチ', 'HP ＋30', 'みどりの村 900G'), ('🐚 かいがらの ゆびわ', 'MP ＋12', 'みなと町 500G'), ('🌊 なみの ピアス', 'MP ＋25', 'みなと町 1400G'), ('🧪 フラスコの ペンダント', 'じゅもんの 力 ＋15', 'かがくの都 800G'), ('⚡ でんきの うでわ', 'こうげき ＋10', 'かがくの都 1200G'), ('🔎 きんの ルーペ', 'かしこさ ＋8', 'かがくの都 1500G'), ('👟 かぜの くつ', '歩くのが 1.4ばい はやい', 'みどりの村の くら（どうの カギ）'), ('⚓ せんちょうの いかり', 'HP ＋25・MP ＋15', 'みなと町の くら（ぎんの カギ）'), ('💠 けんじゃの 石', 'じゅもんの 力 ＋30・MP ＋20', 'かがくの都の くら（きんの カギ）'), ('👑 サイエンスの かんむり', 'HP ＋30・MP ＋30・こうげき ＋12・じゅもんの 力 ＋20', 'たからの島（きんの カギ）')]
def cnt(m, t): return sum(1 for e in m['ents'] if e['t'] == t)
maprows = ''.join(f"<tr><td>{m['name']}</td><td><code>{k}</code></td><td>{m['w']}×{m['h']}</td><td>{FX.get(k, '')}</td><td>{'人 ' + str(cnt(m, 'npc')) + '　' if cnt(m, 'npc') else ''}{'宝箱 ' + str(cnt(m, 'chest')) + '　' if cnt(m, 'chest') else ''}{'理科メモ ' + str(cnt(m, 'obs')) + '　' if cnt(m, 'obs') else ''}{'まものの 出る場所 ' + str(cnt(m, 'mon')) + '　' if cnt(m, 'mon') else ''}{'とびら ' + str(cnt(m, 'door')) + '　' if cnt(m, 'door') else ''}{'場所の しるし ' + str(cnt(m, 'place')) + '　' if cnt(m, 'place') else ''}{'つぼ・タンスなど ' + str(cnt(m, 'srch')) + '　' if cnt(m, 'srch') else ''}{'カギの とびら ' + str(cnt(m, 'lock')) if cnt(m, 'lock') else ''}{'ボスと 門' if cnt(m, 'gate') else ('大魔王' if k == 'maou' else '')}</td></tr>" for k, m in WD['maps'].items())
memo_by = {}
for k, v in WD['memo'].items(): memo_by.setdefault(v['a'], []).append(v['t'])
memorows = ''.join(f"<tr><td>{WD['maps'][a]['name']}</td><td>{len(v)}</td><td>{'／'.join(v)}</td></tr>" for a, v in memo_by.items())
html = f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><title>理科クエスト 設計図（{DAY}）</title>
<style>
@page {{ size: A4; margin: 11mm; }}
body {{ font-family: "Noto Sans CJK JP", "IPAGothic", sans-serif; color: #2C2C2A; font-size: 9.2pt; line-height: 1.42; margin: 0; }}
h1 {{ font-size: 19pt; font-weight: 500; margin: 0 0 2mm; }}
h2 {{ font-size: 12pt; font-weight: 500; margin: 3mm 0 1mm; border-bottom: 1px solid #B4B2A9; padding-bottom: 1mm; }}
h2 {{ break-after: avoid; }} table, .two, .thumbs, .flow, .cols4, li {{ break-inside: avoid; }}
.lead {{ color: #5F5E5A; font-size: 9.3pt; margin: 0 0 3mm; }}
table {{ border-collapse: collapse; width: 100%; font-size: 8.5pt; margin: 1mm 0 1.5mm; }}
th, td {{ border: 1px solid #D3D1C7; padding: .6mm 1.6mm; text-align: left; vertical-align: top; }}
th {{ background: #F1EFE8; font-weight: 500; }}
ul {{ margin: 0; padding-left: 5mm; }} li {{ margin: 0 0 .7mm; }}
.two {{ display: flex; gap: 5mm; }} .two > div {{ flex: 1; }}
img.px {{ image-rendering: pixelated; }} img.map {{ width: 56mm; border: 1px solid #888; display: block; }}
.thumbs {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; margin: 1.5mm 0; }} .thumbs img {{ width: 100%; border: 1px solid #888; display: block; }} .thumbs div {{ font-size: 8pt; color: #5F5E5A; text-align: center; }}
.new {{ color: #A32D2D; }} .small {{ font-size: 8.3pt; color: #5F5E5A; }}
.cols4 {{ display: grid; grid-template-columns: 1.25fr 1.15fr 1fr 1fr; gap: 3mm; }} .cols4 table {{ font-size: 7.9pt; }} .cols4 td, .cols4 th {{ padding: .5mm 1.4mm; }}
.flow {{ display: flex; align-items: stretch; gap: 1.5mm; margin: 1.5mm 0; }} .flow div {{ flex: 1; border: 1px solid #888; border-radius: 2mm; padding: 1.2mm 2mm; background: #F7F6F1; font-size: 8.6pt; }} .flow b {{ display: block; }} .flow span {{ align-self: center; color: #888; }}
.brk {{ break-inside: auto !important; }} tr {{ break-inside: avoid; }}
a {{ color: #185FA5; text-decoration: none; }} code {{ font-size: 8.3pt; }}
td.dr img {{ width: 9mm; image-rendering: pixelated; vertical-align: middle; }}
</style></head><body>
<div class="page">
<h1>理科クエスト 設計図</h1>
<p class="lead">{DAY} 時点（ver 5.2）。佑莉の、声で答える 一問一答ゲーム（生物・地学・化学）の 中身を まとめたもの。問題が 台帳や塾プリントから ゲームへ 入ってくる流れは「佑莉の復習 設計図」の「データの流れ5」を 見る。<span class="new">赤字＝12/26 に 変えた・足した ところ（ver 4.0＝ドラクエ式の たたかい・しょくぎょう・じゅもん・曲、ver 5.0＝歩ける フィールド・新しい 町・カギ・船）。</span></p>
<h2>1. 置き場所</h2>
<table><tr><th style="width:30mm">もの</th><th>場所</th></tr>
<tr><td>ゲーム本体</td><td>GitHub の scan の中の <b>rika-quest/index.html</b>（この 1ファイルだけ。絵・音・地図・内蔵の問題も 中に 入っている。<span class="new">約1.25MB</span>）。開く場所：<a href="https://cooo521.github.io/scan/rika-quest/">https://cooo521.github.io/scan/rika-quest/</a></td></tr>
<tr><td>問題と 記録</td><td>スプレッドシート「佑莉の社会メモリーチェック」（社会と 共用）。<b>問題</b>＝問題の一覧（セットが 生物・地学・化学の行を 読む）／<b>佑莉（理科）の問題</b>＝問題ごとの記録（赤いタブ。ゲームが 保存のたびに 自動で 書きかえる）／<b>れんしゅう記録</b>＝1問ごとの記録／<b>データ</b>＝ゲームの進みぐあい まるごと</td></tr>
<tr><td>つなぐ係</td><td>社会と 同じ Apps Script。<span class="new">12/26 の変更でも 貼りかえ なし</span>（歩いた場所・理科メモ・宝箱は「データ」に まるごと 入る）</td></tr>
<tr><td>絵を作る道具</td><td>rika-quest/tools/：mapgen.py＝ワールドマップ、sprgen.py＝そうびの絵、doc.py＝はかせの絵、<span>mapkit.py＋maps.py＝歩く地図 11まい（絵と「通れる・通れない」と 置く物を いっしょに 作る）、chars.py＝歩くキャラクター、embed_world.py＝できた絵を index.html に 入れなおす、sekkeizu.py＝この設計図</span>、<span class="new">world2.py＝フィールド・新しい 町 3つ・家の中 3つ・たからの島（maps.py から よばれる。ちずの 画面用の 小さい 地図と、場所・道の データも 作る）、</span><span class="new">songs.py＝12/26 に 足した 7曲の 楽ふ（index.html の SONGS に 入れる 形で 出す）</span></td></tr></table>
<h2>2. 1日の流れと 問題の出し方</h2>
<div class="two"><div>
<ul><li>1回の たたかい＝同じ分野の <b>10問</b>。1問 <b>5秒</b>、声で 答える（聞きとりミスは「合っていた」を 自分で えらべる）。10問の あとに <b>やりなおしタイム</b>。</li>
<li><b>毎日、歩けるのは 1しゅう目を 終えてから</b>：その日の 1しゅう目（生物→地学→化学の 順で 3回）は、メニューの「ぼうけんに 出る」で 進める。終えるまで 歩く画面は 出ない（「町を 歩く」は 🔒）。つぎの日は また 最初から。</li>
<li><b>1しゅう＝生物・地学・化学を 1回ずつ。2しゅう目からは 順番 自由</b>（1しゅう目は 生物→地学→化学の 固定）。たたかった 分野は、その しゅうが 終わるまで 休み。1日 <b>3しゅう</b>（9回）まで は 変わらない。</li>
<li><b>エリアは ひとまわり</b>：同じ分野の 3エリアを ぜんぶ 回るまで、行った エリアの まものは ねむる（単元が かたよらない ため。前は 順番に 自動で 回していた）。</li>
<li>1しゅうごとに ものがたりが 1話 すすむ（60話）。<span>その話の エリアだけは、その分野で かならず 起きている（ほかの 2エリアは 休み）。</span></li>
<li>この問題を除外：最初に 作った問題を 出なくできる（塾の問題は 対象外。せっていで もどせる）。</li></ul>
</div><div>
<table><tr><th style="width:8mm">順</th><th>10問の うちわけ（12/7 から 同じ）</th></tr>
<tr><td>①</td><td><b>リベンジ</b>：前の日までに ×だった問題。ぜんぶ 先に 入れる（本番で ○になるまで 毎日）</td></tr>
<tr><td>②</td><td><b>じゅくリベンジ・じゅくテキスト</b>：①と 合わせて <b>6問</b>に なるまで、半分ずつ。別の日に <b>2回</b> ○で 卒業</td></tr>
<tr><td>③</td><td><b>ふつうの問題</b>：のこり。レベル1・2・3を 5・4・1（せっていで 変えられる）。たたかう エリアの単元で、まだ 出ていない問題が 先</td></tr></table>
<p class="small">プログラムでは：<code>lapS()</code>＝きょうの しゅうで 終わった分野（保存データの <code>lapd</code>）、<code>cycS(k)</code>＝分野ごとの 回った エリア（<code>cyc</code>）、<code>awake(エリア)</code>＝まものが 起きているか、<code>markSet()</code>＝たたかいの あとに 記録、<code>walkOK()</code>＝きょう 3回 たたかったか（歩いて よいか）。</p>
</div></div>
<h2 class="new">2-2. たたかいの 形は 2つ（標準は 前の 形）と、マイク</h2>
<table class="new"><tr><th style="width:27mm">こと</th><th>きまり</th></tr>
<tr><td><b>前の 形</b>（標準）</td><td>ver 3.1 と 同じ たたかい：正解すると すぐ こうげき、まちがえると まものの こうげき、HPは 0に ならない。<b>まものが 出てから 1問目まで 6.6秒、問題の 間は 平均 3.2秒で、前の 版と 同じ</b>（はかって たしかめた）。プログラムは <code>battleOld()</code></td></tr>
<tr><td>ドラクエ式</td><td>「せってい」の「たたかいの 形」で えらんだ ときだけ（下の 表）。プログラムは <code>battleDQ()</code>。保存データの <code>bstyle</code> が <code>dq</code> の とき</td></tr>
<tr><td><b>マイク</b></td><td>問題の 画面に いまの ようすを 出す：「🎤 じゅんび中…」「🎤 きいています…」「🎤 エラー：◯◯」「✋ ＋ マイクを 使わない わけ」。最初の 画面にも「🎤 声で こたえる／✋ 自分で ○×：わけ」と 版が 出る。<b>マイクが 使えなかったとき</b>：その 問題を ×に せず、自分で ○×で 出しなおす。せってい（<code>manual</code>）は 書きかえないので、ページを 開きなおすと また マイクを ためす（前は 1回の エラーで ずっと「自分で ○×」に なっていた）。前に 自動で 切りかわっていた 端末は、1回だけ 声に もどす。エラーの 中身は れんしゅう記録の「きこえた言葉」にも「［マイク：◯◯］」と のこる</td></tr></table>
<h2 class="new">2-2b. ドラクエ式の たたかい（せっていで えらんだ とき）</h2>
<div class="flow"><div><b>まものが あらわれる</b>上に ステータスの まど（HP・MP）</div><span>→</span><div><b>10問</b>正解＝みかたの ばん、まちがい＝てきの ばん</div><span>→</span><div><b>やりなおしタイム → けっか</b>今までと 同じ</div></div>
<table class="new brk"><tr><th style="width:27mm">こと</th><th>きまり</th></tr>
<tr><td>変えていない もの</td><td><b>5秒・1回10問・問題の えらび方・○×の 判定・記録・やりなおしタイム・1日3しゅう・1しゅうしてから 歩く</b>。じゅもんは 自動で 出るので、答える 流れは 止まらない。<b>まものが 出てから 1問目までと、問題と 問題の 間の 時間は 前の 版（ver 3.1）と 同じ</b>（はかって たしかめた：1問目まで 6.6秒、間は 平均 3.3秒／前は 3.2秒）。さくせんは 画面 右上の ボタンを おすたびに 切りかわる（おさなくても 進む）</td></tr>
<tr><td>正解したとき</td><td>主人公の ばん：①ひっさつ（ゲージ5つ）②じゅもん（さくせんに そって 自動）③ふつうの こうげき の どれか 1つ。つづけて なかまが 1ぴき（じゅんばん）。<b>2秒以内なら なかま ぜんいん</b>が つづく</td></tr>
<tr><td>まちがえたとき</td><td>まものの ばん：主人公か なかまの だれかが ダメージ（主人公が 3ばい ねらわれやすい）。ボスは 3わり（いかり中は 5わり）で <b>ぜんたいこうげき</b>。「すばやい」まものは 3わりで 2回。なかまは HP 0 で きぜつ（その回は うごけない）</td></tr>
<tr><td>うける ダメージ</td><td>（6＋Lv×5。上限＝HPの もと×1.15）× ふつう 0.18／ボス 0.32 × ふくと あたまの まもり〔60÷(60＋まもりの 合計)〕。いかり 1.35ばい。なかまは 0.85ばい</td></tr>
<tr><td>まものの HP</td><td>ふつう＝200＋Lv×4／ボス＝500＋Lv×85／大魔王＝625＋Lv×106（その エリアで ボスを たおすごとに ＋15％）。主人公の レベルに 合わせて ふえる</td></tr>
<tr><td><b>ぜんめつ</b></td><td>主人公の HPが 0。<b>のこりの 問題は たたかい なしで さいごまで 答える</b>（記録は いつもどおり）→ やりなおしタイム。けいけんちは もらえる。ゴールド・たからばこ・勝ちは なし（<b>持っている ゴールドは へらない</b>）。その回は 1回に 数える。ボスは のこる。まものの むれを たおした あとは たおれない</td></tr>
<tr><td>つよさの めやす</td><td>佑莉の 12/20 の データ（Lv18・宇宙服・なかま 3びき）で 各14回 ためした。ボス戦：10問中 8問以上で ぜんぶ 勝ち／6〜7問で 7わり 勝ち／5問で 半分 勝ち・ぜんめつ 7％／3〜4問で ぜんめつ 2〜3わり。ふつうの たたかい：ぜんめつ なし</td></tr></table>
<h2 class="new">2-3. しょくぎょう・じゅもん・MP・さくせん</h2>
<div class="two brk"><div>
<table class="new"><tr><th>しょくぎょう</th><th>育つ 分野</th><th>とくちょう</th><th>Lv1つごと</th></tr>
<tr><td>🌿 いきもの使い</td><td>生物</td><td>なかまの こうげき 1.25ばい</td><td>HP ＋3</td></tr>
<tr><td>🌟 星よみ</td><td>地学</td><td>MP 1.3ばい。2秒以内の こうげき 1.2ばい</td><td>MP ＋2</td></tr>
<tr><td>⚗️ れんきんじゅつし</td><td>化学</td><td>じゅもんの いりょく 1.25ばい</td><td>じゅもんの 力 ＋5</td></tr>
<tr><td>👑 ばんのう学者</td><td>—</td><td>3つ ぜんぶの とくちょう</td><td>3つとも Lv5 で なれる</td></tr></table>
<ul class="new"><li><b>レベルの 上がり方</b>：その分野の 問題に <b>正解した 数</b>（6・16・30・50・75・105・140 問で Lv2〜8）。どの しょくぎょうに ついていても 3つとも 育つ。やりなおしタイムは 数えない。研究所の とっくんは 数える。</li>
<li>かえる 場所：研究所・メニューの「しょくぎょう」・自分の家。いつでも 無料。<b>おぼえた じゅもんは かえても 使える。</b></li>
<li><b>MP</b>：最大＝6＋Lv×2＋ほん。1日の はじめに 満タン。たたかいの はじめに 最大の 25％ もどる。レベルアップ・家の ベッド（1日1回）・まほうの 水で 満タン。</li></ul>
<table class="new"><tr><th style="width:30mm">さくせん</th><th>じゅもんの 出し方（自動）</th></tr>
<tr><td>バランスよく（はじめ）</td><td>HP 42％より 下で かいふく。こうげきは ふつうの 1.35ばい以上 きくとき。かいふく 1回ぶんの MPは のこす。ボスには よわめる</td></tr>
<tr><td>どんどん こうげき</td><td>こうげきの じゅもんを MPの あるかぎり。かいふくは HP 22％より 下</td></tr>
<tr><td>まもりを だいじに</td><td>HP 62％より 下で かいふく。まもり・よわめるを 先に。こうげきは 2ばい以上 きくときだけ</td></tr>
<tr><td>じゅもんを つかわない</td><td>MPを 使わない</td></tr></table>
</div><div>
<table class="new brk"><tr><th>じゅもん</th><th>MP</th><th>ききめ</th><th>おぼえる</th></tr>{sprows(SPL)}</table>
<p class="small new">じゅもんの ダメージ＝（70＋Lv×3＋ほん×2）× いりょく × はやさ（2秒以内 1.3／3.5秒以内 1／それより おそい 0.85）。「かたい」まものにも へらずに きく。</p>
</div></div>
<h2 class="new">2-4. なかまの やくわりと 音</h2>
<div class="two"><div>
<table class="new"><tr><th style="width:22mm">やくわり</th><th>自分の ばんに すること</th></tr>
<tr><td>⚔️ アタッカー</td><td>てき 1ぴきを こうげき（ほかの やくわりに 入らない まもの ぜんぶ。ボスも これ）</td></tr>
<tr><td>✨ まほう</td><td>てきが 2ひき以上なら ぜんたいこうげき（1ぴきあたり 0.6ばい）</td></tr>
<tr><td>💚 いやし</td><td>HPが 7わりより 下の みかたが いたら かいふく。いなければ こうげき（0.7ばい）</td></tr>
<tr><td>🛡️ まもり</td><td>みんなを かばう（つぎの 2〜3回、うける ダメージ 半分）。かばい中は こうげき（0.8ばい）</td></tr></table>
<ul class="new"><li>なかまの HP＝30＋Lv×8（ボス ＋36、レア ＋18、しんか ＋14）。力＝24＋こうげき×4。</li><li>Lv3：25％で きゅうしょ（1.7ばい）／Lv5：しんか／Lv8：3わりで 2回 こうどう。レベルの 上がり方は 前と 同じ（2回 たたかうと 1つ）。</li><li>やくわりは「なかま」と「まもの ずかん」で 見られる。</li></ul>
</div><div>
<table class="new"><tr><th style="width:16mm">曲</th><th>使う 場面</th></tr>{''.join(f"<tr><td><code>{k}</code></td><td>{d}</td></tr>" for k, d in SONGS)}</table>
<ul class="new"><li>曲は 5 → <b>12</b>。みじかい ファンファーレ：勝ち・レベルアップ・しょくぎょうや じゅもん・ベッド・ぜんめつ。文字が 出るときの 音、じゅもんの 音。</li><li>ぜんぶ オリジナル（ドラクエの 曲・まもの・じゅもんの 名前は 使っていない）。音の ファイルは なく、プログラムが その場で 鳴らす。</li></ul>
</div></div>
</div>
<div class="page">
<h2 class="new">3-0. 広がった 世界（12/26 ver 5.0）</h2>
<div class="flow"><div><b>はじまりの町</b>北の 門から 出る</div><span>→</span><div><b>フィールド</b>歩いて 町や エリアの しるしに 入る（まものは 出ない）</div><span>→</span><div><b>町・エリア</b>やどや・店・しらべる／エリアでは 今までどおり たたかい</div><span>→</span><div><b>ちず</b>行ったことの ある 場所へ ひとっとび</div></div>
<div class="two brk"><div style="flex:0 0 74mm"><img class="map px" style="width:74mm" src="{thumb('world', 420)}"></div><div>
<table class="new brk"><tr><th style="width:24mm">こと</th><th>きまり</th></tr>
<tr><td>変えていない もの</td><td><b>たたかいは エリアの 中だけ</b>（フィールド・町に まものは 出ない）。5秒・10問・出題・記録・1日3しゅう・1しゅうしてから 歩く。「すぐ たたかう」も 今までどおり</td></tr>
<tr><td>フィールド</td><td>64×56マスの 1まいの 地図。西＝生物、北東＝地学、南東＝化学。しるし（15か所）に 入ると その 地図へ。出口から 出ると しるしの 前に もどる。上の 1行に「もくてき：◯◯は 北東」と 方角が 出る</td></tr>
<tr><td>ちず（🗺️・Cキー）</td><td>前は どの エリアへも 行けたが、<b>行ったことの ある 場所だけ</b>に なった（はじめは はじまりの町だけ。「？」の 場所へは 歩いて 行く）。メニューの ちず・いどうの 絵も 新しい 地図に そろえた</td></tr>
<tr><td>新しい 町 3つ</td><td>みどりの村（生物）・みなと町 ポルト（地学）・かがくの都 ラボリア（化学）。どの町にも <b>やどや</b>（20＋Lv×2 ゴールドで MP 満タン。何回でも）、<b>その町だけの 店</b>（アクセサリーと アイテム 3しゅるい）、入れる 家（本だな＝理科メモ、タンス・つぼ）、カギの かかった くら</td></tr>
<tr><td>しらべる</td><td>つぼ・タル・木ばこ・タンス（23こ）：1回だけ ゴールドか アイテム（からの ものも ある）。本だな（10こ）：<b>理科メモ</b>（51 → 61こ。こん虫の 育ち方、月の 満ち欠け、気体の つくり方 など）</td></tr>
<tr><td><b>カギ</b>（3しゅるい）</td><td>どう＝みどりの村の 村長（<b>しょくぎょうの どれかが Lv3</b>）／ぎん＝みなと町の 長（<b>バッジ 5こ</b>）／きん＝かがくの都の 市長（<b>3つの しょくぎょうが ぜんぶ Lv4</b>）。町の くらと、たからの島の 3つの へやが ひらく</td></tr>
<tr><td><b>船</b></td><td>みなと町の 船長が <b>バッジ 3こ</b>で かしてくれる。東の さんばしから のる。海の 上を 進み、岸に 向かって 進むと おりる（おした 場所へも 行ける）。船でしか 行けない 場所：入り江の 島（うちゅうの はて）、たからの島、小島 2つ</td></tr>
<tr><td>ものがたり</td><td>つぎの 話の エリアに 入ると、入口の 近くに <b>話の 人が「！」を 出して まっている</b>。話しかけると その場で 話が 進み、そのまま たたかいに なる（まものに 先に ふれても、今までどおり 話が 出る）</td></tr></table>
</div></div>
<div class="thumbs">{''.join(f'<div><img src="{thumb(k)}">{WD["maps"][k]["name"]}</div>' for k in ('t1', 't2', 't3', 'isle'))}</div>
<table class="new"><tr><th style="width:44mm">アクセサリー（新しい そうびの 場所。1つだけ）</th><th>ききめ</th><th>手に入る 場所</th></tr>{''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in ACC)}</table>
<p class="small new">プログラムでは：フィールドの 地図は <code>WD.maps.world</code>（<code>solid</code> の「~」＝海。船の ときだけ 通れる）。しるし＝<code>place</code>、しらべる もの＝<code>srch</code>、カギの とびら＝<code>lock</code>、話の 人＝<code>ev</code>（その場で 作る）。やどや＝<code>inn()</code>、町の 店＝<code>tshop()</code>、町の人の せりふ＝<code>wNpc2()</code>、ちず＝<code>wMap()</code>。</p>
<h2>3. 歩ける世界（12/19 に 作った）</h2>
<div class="flow"><div><b>はじまりの町</b>キーボードで 歩く。人と 話す。建物に 入る</div><span>→</span><div><b>フィールド</b>北の門から 出る<span class="new">（12/26 から。前は 行き先を えらぶ ちず）</span></div><span>→</span><div><b>エリア（9つ）</b>見えている まものに ふれると、10問の たたかい</div><span>→</span><div><b>けっか</b>「もどって 歩く」で 同じ場所へ。3回 かつと ボスの 門が ひらく</div></div>
<div class="thumbs">{''.join(f'<div><img src="{thumb(k)}">{WD["maps"][k]["name"]}</div>' for k in ('town', 'b1', 'e2', 'c1'))}</div>
<div class="two"><div>
<ul><li><b>そうさ</b>：やじるしキー（WASD）で 歩く／Enter・スペースで 話す・しらべる／M か Esc で メニュー／C で ちず。画面の 十字キーは 出さない。行きたい 場所を おす（タップ）と そこまで 歩く（スマホ用）。</li>
<li><b>まもの</b>：起きている エリアでは 3びきが 見えていて、うろうろ 歩き、近づくと よってくる。ふれると たたかい。光っている まものは レア（ふれると かならず レアが 出る）。ねむっている エリアでは「Zzz」。</li>
<li><b>ボスの門</b>：エリアの おくに ボスが いる。その エリアで 3回 かつと 門が ひらき、まものの かわりに ボスが まつ（たたかいの 中身は ボス戦）。</li>
<li><b>ものがたり</b>：その話の エリアで まものに ふれると、話が 出てから たたかいに なる。</li>
<li><b>なかま</b>：つれている まもの（3びきまで）が 後ろを ついて歩く。<b>主人公</b>は 4方向に 歩き、ふくと ぼうしが 見た目に 出る。</li></ul>
</div><div>
<ul><li><b>理科メモ（51こ）</b>：キラッと 光る ところを しらべると、入試に 出る 知識が 1つ 手に入る（＋15G）。としょかん と メニューの「理科メモ」で 読みかえせる。</li>
<li><b>宝箱（18こ）</b>：1回きり。アイテムか ゴールド。</li>
<li><b>町の 建物</b>：研究所＝はかせの研究所<span class="new">・しょくぎょうを かえる</span>／ばいてん／自分の家＝そうび・もちもの・なかま<span class="new">・ベッド（MP 満タン、1日1回）・しょくぎょう・じゅもん</span>／としょかん＝理科メモ・ずかん・ものがたり・きろく／けいじ板＝きろく。</li>
<li><b>すぐ たたかう</b>：歩かずに つぎの たたかいへ（今までの 流れ）。時間の ない日用。</li>
<li><b>メニュー</b>：前の 最初の画面（9章）。「歩く画面を つかわない」を おすと、前の 形だけで 遊べる。</li>
<li><b>歩ける 条件</b>：その日の 1しゅう目を 終えてから（2章）。終えた ときの けっかの 画面に「町を 歩く」が 出る。</li>
<li><b>はじめに</b>：Google の 記録を 読みこむ間（数秒）は 歩けない（古い記録で 上書き しないため）。</li></ul>
</div></div>
</div>
<div class="page">
<h2>3-2. 地図の 一覧と しくみ</h2>
<table><tr><th>名前</th><th>ID</th><th>マス</th><th>えんしゅつ</th><th>置いてある もの</th></tr>{maprows}</table>
<div class="two"><div>
<ul><li>1マス＝16ドット。地図の絵は 1まいの PNG（<code>SPR.wm_ID</code>）。通れる・通れない と 置く物は <code>WD.maps.ID</code>（<code>solid</code>＝マスごとの かべ、<code>ents</code>＝人・宝箱・理科メモ・とびら・出口・まものの 出る場所・ボス・門、<code>spawn</code>＝はじめの 位置）。</li>
<li>絵と データは <b>maps.py が 同じ もとから 作る</b>（木を 置けば 絵と かべが いっしょに できる）。作るときに「ぜんぶの 物に 歩いて とどくか」を 自動で たしかめる。</li>
<li>歩く しくみは index.html の「歩く世界」の ところ（<code>wEnter</code>＝地図に 入る、<code>wUpdate</code>・<code>wDraw</code>＝動かす・えがく、<code>wAct</code>＝話す・しらべる、<code>wEncounter</code>＝たたかいへ、<code>wMap</code>＝ちず）。出題（<code>pick</code>）は 変えていない。</li></ul>
</div><div>
<ul><li><b>地図を 直す 手順</b>：tools で <code>python3 maps.py</code> → <code>python3 embed_world.py</code>（index.html に 入れなおす）。キャラクターは <code>chars.py</code>。</li>
<li>歩くキャラクター：16×22ドット、下・上・左（右は 左右反転）× 立ち・歩き2コマ。主人公は ふく 11しゅるい（<code>SPR.ow_a0</code>…）に ぼうし 8しゅるい（<code>ow_h1</code>…）を かさねる。町の人は 12人ぶん（<code>ow_n_◯◯</code>）。</li>
<li>画面の 大きさ：パソコンでは 横20〜25マス×たて13マスを、まどに 合わせて 大きく 出す。スマホでは 13×14マス。</li></ul>
<img class="px" src="{sheet('ow_a2')}" style="height:9mm"> <img class="px" src="{sheet('ow_n_hakase')}" style="height:9mm">
</div></div>
<table><tr><th style="width:30mm">理科メモ</th><th style="width:8mm">数</th><th>しらべる もの</th></tr>{memorows}</table>
<h2>4. ワールドマップ（サイエンシアの ちず）</h2>
<div class="two"><div style="flex:0 0 58mm"><img class="map px" src="{SPR['map_w']}"></div><div>
<ul><li class="new">12/26 から、<b>フィールドの 地図を 小さく した 絵</b>（320×280）に なった。西＝生物、北東＝地学、南東＝化学、南西＝はじまりの町、入り江の 島＝うちゅうの はて（大魔王）。歩く 世界と 同じ 形。</li>
<li>場所の 位置（<code>POS</code>）と 道（<code>ROADS</code>）を 持っていて、主人公は 道を たどって 歩く。</li>
<li>歩く 画面の「ちず」：やじるしキーで えらんで Enter（または おす）。まものが 起きている エリアは 光り、ねむっている エリアは「z」。ボスが 出た エリアは「！」。<span class="new">行ったことの ある 場所だけ えらべる。</span></li>
<li class="new">絵と 場所・道の データは world2.py が 作り、embed_world.py が <code>SPR.map_w</code>・<code>POS</code>・<code>ROADS</code> に 入れる（mapgen.py は もう 使わない）。</li></ul>
<h2>5. 役職（しょうごう）LV99 まで 19段階</h2>
<table><tr>{''.join(f'<th>Lv{l}</th>' for l, _ in titles[:10])}</tr><tr>{''.join(f'<td>{t}</td>' for _, t in titles[:10])}</tr></table>
<table><tr>{''.join(f'<th>Lv{l}</th>' for l, _ in titles[10:])}</tr><tr>{''.join(f'<td>{t}</td>' for _, t in titles[10:])}</tr></table>
<p class="small">つぎの レベルに 必要な けいけんち＝40＋レベル×25。</p>
</div></div>
</div>
<div class="page">
<h2>6. そうび（41個）</h2>
<div class="cols4">{''.join('<table><tr><th>' + nm + '</th><th>＋</th><th>G</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{v}</td><td>{p if p else "—"}</td></tr>' for a, v, p in rows) + '</table>' for nm, rows in items)}</div>
<p class="small"><span class="new">HP＝24＋レベル×4。MP＝6＋レベル×2＋ほん。</span><span class="new">このほかに アクセサリー 12こ（3-0 の 表）。</span>こうげき＝レベル×2＋どうぐ＋バッジ×3。まもり＝レベル＋ふく＋あたま<span class="new">（うける ダメージを へらすのは ふくと あたまの 分）</span>。かしこさ＝ほん（1につき もらえる ゴールド ＋2％）。買った そうびは なくならない。<span>ふくと ぼうしは、歩く 主人公の 見た目にも 出る。</span></p>
<h2>7. アイテム（もちもの）</h2>
<table><tr><th style="width:42mm">アイテム</th><th style="width:10mm">G</th><th>ききめ</th></tr>{''.join(f'<tr><td>{a}</td><td>{p}</td><td>{d}</td></tr>' for a, p, d in cons)}</table>
<ul class="small"><li>ばいてんで 買う（1しゅるい 9こまで）。たたかいの あとの たからばこ（10問 ぜんぶ正解で かならず 1こ、8〜9問で 40％）<span>と、エリアに 置いてある 宝箱</span>からも 出る。「もちもの」で えらぶと、つぎの ぼうけんの はじめに 1こずつ 自動で 使う。</li><li>勉強の きまりは 変えない：5秒・○×の判定・出題に かかわる アイテムは 作らない。</li></ul>
<h2>8. はかせの研究所（単元ごとの とっくん）</h2>
<p class="small"><span>町の「研究所」の とびら</span>（または メニューの タイル）→ 分野3つ → 研究室（10こ）。はかせは 大魔王に あやつられて わるい はかせに なっている。7問 せいかいで いい はかせに もどる。</p>
<table><tr><th>分野</th><th>研究室</th><th>はかせ</th><th>いい</th><th>わるい</th><th>入る 問題（問題番号の 単元）</th></tr>{''.join(f'<tr><td>{f}</td><td>{n}</td><td>{d}はかせ</td><td class="dr"><img src="{SPR.get("dr_" + i, "")}"></td><td class="dr"><img src="{SPR.get("dre_" + i, "")}"></td><td>{t}</td></tr>' for f, n, d, i, t in labs)}</table>
<div class="two"><div><table><tr><th style="width:17mm">こと</th><th>きまり</th></tr>
<tr><td>1回</td><td>その研究室の 10問（1問5秒・声）。前に ×だった問題 → まだ 出ていない問題 → 古い問題の 順。あとに やりなおしタイム</td></tr>
<tr><td>たすける</td><td>わるい はかせの ときは「あやつりゲージ」。7問 せいかいした しゅんかんに いい はかせに もどる（★1）</td></tr>
<tr><td>ほし</td><td>★1＝7問／★2＝9問／★3＝ぜんぶ せいかい＋平均3秒以内</td></tr>
<tr><td>また あやつられる</td><td>★を とった 研究室で、①新しい 塾の問題が 入った ②さいごに 勝ってから 10日 ③その研究室の 問題を 3問 まちがえた ④「いっしょに 研究」で 7問に とどかなかった</td></tr></table></div>
<div><table><tr><th style="width:17mm">こと</th><th>きまり</th></tr>
<tr><td>はかせ号</td><td>分野の 研究室が ぜんぶ ★3で「○○はかせ号」</td></tr>
<tr><td>ごほうび</td><td>せいかい 1問で けいけんち8・6G。勝つと ＋20、たすけると ＋60・80G、★が ふえると 1つにつき ＋40、はかせ号で ＋300</td></tr>
<tr><td>せいせき</td><td>研究室の カードに 正解率の バー（とくい 85%〜＝緑、にがて 〜70%＝赤）。分野ごとに「にがてだけ 10問」</td></tr>
<tr><td>記録・保存</td><td>○×は ぼうけんと 同じ 記録に 入る（× → つぎの日の リベンジ）。保存データの <code>lab</code>・<code>labCert</code></td></tr></table></div></div>
<h2>9. 画面の つくり</h2>
<table><tr><th style="width:36mm">画面</th><th>中身</th></tr>
<tr><td>歩く画面（きょうの 1しゅうを 終えると 最初に 出る）</td><td>上＝場所の名前、きょうの しゅう回と 分野の ✔、ゴールド／もくてきの 1行／歩く 画面／下＝ちず・メニュー・すぐ たたかう</td></tr>
<tr><td>メニュー（前の 最初の画面。<span>1しゅうを 終えるまでは これが 最初に 出る</span>）</td><td>ぼうけんに 出る（＝すぐ たたかう）、<span>町へ もどって 歩く（1しゅうを 終えるまでは 🔒 で「あと ◯回」と 出る）</span>、タイル <span class="new">8こ</span>（はかせの 研究所／ものがたり・ちず<span>・理科メモ</span>／ばいてん・そうび／なかま・ずかん／<span class="new">しょくぎょう／じゅもん・さくせん</span>／きろく／せってい）<span class="new">。12/26 の 版を はじめて 開くと「たたかいが パワーアップ！」の おしらせが 1回 出る</span>、<span>歩く画面を つかわない の 切りかえ</span></td></tr>
<tr class="new"><td>たたかいの 画面</td><td>上から：しゅう回と 分野／ステータスの まど（主人公と なかまの HP・MP・レベル）／ひっさつゲージと さくせんの ボタン／まものの 絵（じゅもんの えんしゅつは ここに 出る）／まものの 名前と HP／メッセージ または 問題／ボタン</td></tr>
<tr><td>もどる</td><td>1つ前の 画面へ。<span>歩く画面から 入った ときは、歩いていた 場所へ もどる</span></td></tr></table>
<h2>10. 保存する中身と 変更の記録</h2>
<ul><li>進みぐあいは 端末の中と Google（「データ」シート）に まるごと 保存。<span>12/19 に <code>walk</code>（いる 地図と 位置、あけた 宝箱 <code>chest</code>、見つけた 理科メモ <code>memo</code>）、<code>lapd</code>（きょうの しゅうで 終わった 分野）、<code>cyc</code>（分野ごとの 回った エリア）、<code>walkOff</code>（歩く画面を 使わない）を 足した。古い記録は そのまま 読める。</span><span class="new">12/26 に <code>job</code>（いまの しょくぎょう <code>cur</code> と、分野ごとの 正解数 <code>xp</code>）、<code>tac</code>（さくせん）、<code>mp</code>（きょうの のこり MP と ベッドを 使ったか）、<code>news4</code>（おしらせを 見たか）、<code>bstyle</code>（たたかいの 形）を 足した。ver 5.0 で <code>walk</code> の 中に <code>seen</code>（行った 場所）・<code>keys</code>（カギ）・<code>open</code>（あけた とびら）・<code>ship</code>（船の 場所）・<code>sail</code>（のっているか）、<code>equip.x</code>（アクセサリー）、<code>news5</code> を 足した。12/20 までの 記録は そのまま 読める（しょくぎょうは 3つとも Lv1 から）。</span></li>
<li class="new">2026-12-26（ver 5.2）：たたかいの 標準を 前の 形（ver 3.1 と 同じ）に もどし、ドラクエ式は「せってい」で えらぶ 形に した。マイクが 使えないときに ずっと「自分で ○×」に なるのを やめ、ようすを 画面に 出すように した。最初の 画面に 版を 出した。</li>
<li class="new">2026-12-26（ver 5.1）：たたかいの 前に「たたかう／さくせん／にげる」で 止まるのを やめた（声だけで 進む、前の 流れに もどした）。メッセージを 速くして、問題の 間の 時間を 前と 同じに した。さくせんは 右上の ボタンに。</li>
<li class="new">2026-12-26（ver 5.0）：歩ける フィールド、新しい 町 3つ（やどや・その町だけの 店・入れる 家）、アクセサリー 12こ、つぼ・タンス・本だな、カギ 3しゅるいと カギの とびら 6つ、船、たからの島、理科メモ 51→61、ものがたりを 場所の 出来事に。ちずは 行ったことの ある 場所だけに。地図は 11 → 19まい。Apps Script の 貼りかえ なし。</li>
<li class="new">2026-12-26（ver 4.0）：たたかいを ドラクエ式に（ステータスの まど、じゅもんと MP、さくせん、なかまが 1ぴきずつ こうどう、てきの ぜんたいこうげき、ぜんめつ）。しょくぎょう 4つ、じゅもん 20こ、なかまの やくわり 4つ、アイテム 2つ、曲 5→12、ファンファーレ。まものに こうげきされた あと 画面が 一瞬 暗くなるのを 直した。勉強の きまりは 変えていない。Apps Script の 貼りかえ なし。</li>
<li>2026-12-19（ver 3.1）：毎日、その日の 1しゅう目（生物→地学→化学）を 終えるまで 歩けないように した。1しゅう目の 順番は 固定に もどした。</li>
<li>2026-12-19（ver 3.0）：歩ける世界（町・9エリア・うちゅうの はて の 11地図、キーボード操作、見える まもの、ボスの門、理科メモ 51こ、宝箱 18こ、天気や 夜の えんしゅつ）。1しゅうの 順番を 自由に。Apps Script の 貼りかえ なし。</li>
<li>2026-12-14（ver 2.2〜2.4）：「この問題を除外」、「はかせの研究所」、最初の画面の 作りかえ。</li>
<li>2026-12-10：「佑莉（理科）の問題」タブを 問題ごとの記録の形にして、ゲームが 自動で 書くようにした。</li>
<li>2026-12-07（ver 2.1）：役職 19段階／そうび 41個／アイテム／ワールドマップ作り直し／出題の配分（リベンジ＋じゅくは 6問まで、じゅくは 2回○で卒業）。</li>
<li>2026-12-05（ver 2.0）：60話の ものがたりと ちずを 追加。</li></ul>
</div>
</body></html>'''
name = f'設計図_理科クエスト_{DAY}（元のHTML）.html'
open('out/' + name, 'w', encoding='utf-8').write(html); print(name, len(html))
