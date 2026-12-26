# plan.py の newG.json から、社会の問題だけの alias.js を 作る（ほかの 社会の 答えと かぶるもの・めずらしい 読みは 外す）
import json,re,unicodedata,pykakasi
kk=pykakasi.kakasi()
def norm(s):
    s=unicodedata.normalize('NFKC',str(s)).lower();s=''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
    return re.sub(r'[\s、。，．,.・「」『』！？!?ー〜~\-]','',s)
hira=lambda s:norm(''.join(x['hira'] for x in kk.convert(str(s))))
MON=json.load(open('/tmp/claude-tool-results/76bd951e-b2f6-57b2-a35c-89f5ed5d0818/toolu_01RKjz4gXfEb2tie9urYKzHz-35505365.txt'))['values']
newG=json.load(open('newG.json'));SH={'1','2','3','地理','公民','歴史1','歴史2','歴史3'}
cand={o['row']:[re.sub(r'\s+','',k) for k,v in o['new']] for o in json.load(open('cand.json'))}
strip=lambda a:re.sub(r'[（(].*?[）)]','',a)
ans=[(i,norm(strip(r[5]))) for i,r in enumerate(MON[1:],start=2) if len(r)>5 and r[1].strip() in SH and r[5].strip()]
MINED={x for v in cand.values() for x in v}|{'バングラディシュ'}
al={};st={'かぶり':0,'読み':0}
for k,v in newG.items():
    i=int(k);r=MON[i-1]+['']*8
    if r[1].strip() not in SH or not str(r[0]).strip(): continue
    old=[a.strip() for a in re.split(r'[、,，]',r[6]) if a.strip()];me=norm(strip(r[5]))
    kana={norm(a) for a in old if re.fullmatch(r'[ぁ-んー]+',a)}|{hira(strip(r[5]))};mined=MINED
    keep=[]
    for a in v.split('、'):
        if a in old: continue
        n=norm(a)
        if any(j!=i and b!=me and len(b)>=2 and n in b for j,b in ans): st['かぶり']+=1;continue
        if a not in mined and hira(a) not in kana: st['読み']+=1;continue
        keep.append(a)
    if keep: al[str(r[0]).strip()]=keep
js="// 聞きとりを 育てる：音声入力が 出しやすい「同じ読みの 言葉」と、記録から 拾った 聞こえ方（tools の mine.py → plan.py → gen_alias.py で 作る）\nconst ALIAS="+json.dumps(al,ensure_ascii=False,separators=(',',':'))+";\n"
open('/home/claude/v2/alias.js','w',encoding='utf8').write(js);print(st,'問題',len(al),'言い方',sum(len(v) for v in al.values()),len(js.encode()),'バイト')
