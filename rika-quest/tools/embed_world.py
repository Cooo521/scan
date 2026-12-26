# out/ に できた 絵（wm_◯◯.png＝地図、ow_◯◯.png＝歩くキャラクター）と world.json を、../index.html に 入れなおす
import json, base64, os
F = '../index.html'; O = 'out/'
lines = open(F, encoding='utf-8').read().split('\n')
i = [k for k, l in enumerate(lines) if l.startswith('const SPR=')][0]
SPR = json.loads(lines[i][len('const SPR='):].rstrip(';'))
for k in [k for k in SPR if k.startswith(('wm_', 'ow_'))]: del SPR[k]
for f in sorted(os.listdir(O)):
    if f.endswith('.png') and f.startswith(('wm_', 'ow_')): SPR[f[:-4]] = 'data:image/png;base64,' + base64.b64encode(open(O + f, 'rb').read()).decode()
lines[i] = 'const SPR=' + json.dumps(SPR, ensure_ascii=False) + ';'
j = [k for k, l in enumerate(lines) if l.startswith('const WD=')][0]
WD = json.load(open(O + 'world.json', encoding='utf-8'))
lines[j] = 'const WD=' + json.dumps(WD, ensure_ascii=False, separators=(',', ':')) + lines[j][lines[j].rindex(',WMEMO='):]
# ちずの 画面の 絵（フィールドを 小さく した もの）と、場所・道の データ（world2.py が 作る）
if os.path.exists(O + 'map_w_new.png') and os.path.exists(O + 'mapdata.json'):
    SPR['map_w'] = 'data:image/png;base64,' + base64.b64encode(open(O + 'map_w_new.png', 'rb').read()).decode(); lines[i] = 'const SPR=' + json.dumps(SPR, ensure_ascii=False) + ';'
    md = json.load(open(O + 'mapdata.json', encoding='utf-8')); k = [n for n, l in enumerate(lines) if l.startswith('const POS=')][0]
    lines[k] = 'const POS=' + json.dumps(md['POS'], separators=(',', ':')) + ',ROADS=' + json.dumps(md['ROADS'], separators=(',', ':')) + lines[k][lines[k].index(',posNow='):]
open(F, 'w', encoding='utf-8').write('\n'.join(lines))
print('入れなおした：絵', sum(1 for k in SPR if k.startswith(('wm_', 'ow_'))), 'まい、地図', len(WD['maps']), 'まい、理科メモ', len(WD['memo']), 'こ')
