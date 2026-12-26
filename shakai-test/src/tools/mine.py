import json,re,unicodedata,collections,difflib,pykakasi
kk=pykakasi.kakasi()
LOG=json.load(open('/tmp/claude-tool-results/76bd951e-b2f6-57b2-a35c-89f5ed5d0818/toolu_01BkuPgpoz8YToAoJpqm5kvh-ecd6228c.txt'))['values']
MON=json.load(open('/tmp/claude-tool-results/76bd951e-b2f6-57b2-a35c-89f5ed5d0818/toolu_01RKjz4gXfEb2tie9urYKzHz-35505365.txt'))['values']
def norm(s):
    s=unicodedata.normalize('NFKC',str(s)).lower()
    s=''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
    return re.sub(r'[\s、。，．,.・「」『』！？!?ー〜~\-]','',s)
hira=lambda s:norm(''.join(x['hira'] for x in kk.convert(str(s))))
rows={}   # (問題文, 答え) → 行番号（1はじまり）
allans=set()
for i,r in enumerate(MON[1:],start=2):
    r=r+['']*(8-len(r))
    if not r[4].strip() or not r[5].strip(): continue
    q=re.sub(r'^【[^】]*】','',r[4].strip());rows[(q,r[5].strip().replace('%','％'))]=(i,r)
    base=re.sub(r'[（(].*?[）)]','',r[5]);allans.add(norm(base))
    for a in re.split(r'[、,，]',r[6]):
        if a.strip() and not a.strip().startswith('!'): allans.add(norm(a))
allans={a for a in allans if len(a)>=2}
cand=collections.defaultdict(collections.Counter);skip=collections.Counter();ex=collections.defaultdict(list)
for r in LOG[1:]:
    r=r+['']*(10-len(r))
    if not r[6].startswith('○（') or not r[9].strip(): continue
    q=re.sub(r'^【[^】]*】','',r[4].strip());key=(q,r[5].strip())
    if key not in rows: skip['シートに ない（自動の問題など）']+=1;continue
    i,row=rows[key];ansb=re.sub(r'[（(].*?[）)]','',row[5]);ah=hira(ansb);accs=[norm(ansb)]+[norm(a) for a in re.split(r'[、,，]',row[6]) if a.strip()]
    for seg in re.split(r'\s*／\s*',r[9]):
        n=norm(seg)
        if len(n)<2 or len(n)>14: skip['短すぎ・長すぎ']+=1;continue
        if any(a and a in n for a in accs): skip['もう 正解に なる 言い方']+=1;continue
        if re.fullmatch(r'[\d年]+',n): skip['数字だけ']+=1;continue
        hh=hira(seg);ratio=difflib.SequenceMatcher(None,ah,hh).ratio()
        if ratio<0.6: skip['読みが 遠い']+=1;ex['far'].append((ansb,seg,round(ratio,2)));continue
        other=[a for a in allans if a not in accs and (a in n or n in a)]
        if other: skip['ほかの問題の 答えと かぶる']+=1;ex['dup'].append((ansb,seg,other[:2]));continue
        cand[i][seg.strip()]+=1;ex[i].append(round(ratio,2))
print(dict(skip));print('候補の 問題数',len(cand),'言い方の数',sum(len(c) for c in cand.values()))
print('かぶり例',ex['dup'][:12]);print('遠い例',ex['far'][:25])
out=[]
for i,c in sorted(cand.items()):
    r=MON[i-1]+['']*8;out.append({'row':i,'id':r[0],'set':r[1],'a':r[5],'old':r[6],'new':list(c.items())})
json.dump(out,open('cand.json','w'),ensure_ascii=False,indent=0)
for o in out: print(o['row'],o['set'],o['a'],'|',o['old'][:30],'|',' , '.join(f'{k}×{v}' for k,v in o['new']))
