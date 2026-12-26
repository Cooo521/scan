import json,re,unicodedata,collections,pickle,os,pykakasi
exec(open('mine.py').read().split("rows={}")[0])
kw=pickle.load(open(os.path.dirname(pykakasi.__file__)+'/data/kanwadict4.db','rb'))
rev=collections.defaultdict(list)
for d in kw.values():
    for surf,rs in d.items():
        if not re.search(r'[一-龥]',surf) or len(surf)>6: continue
        for rd,ctx in rs:
            if ctx is None and surf not in rev[rd]: rev[rd].append(surf)
cand={o['row']:o for o in json.load(open('cand.json'))}
REJECT={(2362,'労働基本法'),(2408,'天文台'),(2528,'5月'),(2637,'妖怪'),(2684,'砂漠'),(2808,'永楽通報'),(2151,'火葬 型火山'),(2151,'仮想型火山'),(2670,'わにゃ バングラディシュ')}
EXTRA={2670:['バングラディシュ']}
newG={};stat=collections.Counter();samples=[]
BYANS=collections.defaultdict(list)
for ci,o in cand.items():
    rr=MON[ci-1]+['']*8;nb=norm(re.sub(r'[（(].*?[）)]','',rr[5]).strip())
    for k,v in o['new']:
        if (ci,k) not in REJECT: BYANS[nb].append(re.sub(r'\s+','',k))
    for k in EXTRA.get(ci,[]): BYANS[nb].append(k)
for i,r in enumerate(MON[1:],start=2):
    r=r+['']*(8-len(r))
    if not r[4].strip() or not r[5].strip(): continue
    old=[a.strip() for a in re.split(r'[、,，]',r[6]) if a.strip()];base=re.sub(r'[（(].*?[）)]','',r[5]).strip()
    have=[norm(base)]+[norm(a) for a in old];add=[]
    def put(x,why):
        n=norm(x)
        if len(n)<2 or any(h and h in n for h in have): return
        add.append(x);have.append(n);stat[why]+=1
    for k in BYANS.get(norm(base),[]): put(k,'記録から')
    if False:
        pass
    hb=hira(base);kana=[a for a in old+[base] if re.fullmatch(r'[ぁ-んー]+',a) and len(a)>=3 and (norm(a)==hb or a==base)]
    hom=[]
    for kn in kana:
        for s in rev.get(kn,[]):
            if s not in hom: hom.append(s)
    hom.sort(key=len)
    for s in hom[:20]: put(s,'同じ読み')
    if add: newG[i]='、'.join(old+add);samples.append((i,r[5],add))
print(dict(stat),'変える行',len(newG),'全行',len(MON)-1)
import random;random.seed(3)
for s in random.sample(samples,30): print(s[0],s[1],'＋',s[2])
json.dump(newG,open('newG.json','w'),ensure_ascii=False)
print('いちばん 長い セル',max(len(v) for v in newG.values()))
