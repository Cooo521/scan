import asyncio,json,random
from playwright.async_api import async_playwright
GAS='https://script.google.com/macros/s/T/exec'
def diff(a,b,p=''):
    if type(a)!=type(b): return [p]
    if isinstance(a,dict): return [x for k in set(a)|set(b) for x in ([p+'.'+k] if (k in a)!=(k in b) else diff(a[k],b[k],p+'.'+k))]
    if isinstance(a,list): return [p+'#'] if len(a)!=len(b) else [x for i,(u,v) in enumerate(zip(a,b)) for x in diff(u,v,p+f'[{i}]')]
    return [] if a==b else [p]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for game,path,seed in(('社会','/shakai-test/',"(()=>{QSALL.forEach((q,i)=>{if(i%3)S.rec[q.id]={n:i%7+1,ok:i%5,last:Date.now()-i*9e5,lastOk:!!(i%2),t:2.5};});for(let i=0;i<900;i++)S.log.push({d:'2026/12/'+String(i%28+1).padStart(2,'0'),q:QSALL[i%QSALL.length].id,ok:i%2,t:2});S.exp=27258;S.items.heal=7;save();})()"),('理科','/rika-quest/',"(()=>{QSALL.forEach((q,i)=>{if(i%3)S.rec[q.id]={n:i%7+1,ok:i%5,last:Date.now()-i*9e5,lastOk:!!(i%2),t:2.5,due:0};});for(let i=0;i<900;i++)S.log.push({d:'2026/12/'+String(i%28+1).padStart(2,'0'),id:QSALL[i%QSALL.length].id,s:QSALL[i%QSALL.length].set,ok:!!(i%2),t:2});S.exp=7431;S.gold=5555;save();})()")):
            sv={'rec':None,'log':[]}
            async def h(route):
                r=route.request
                if r.method=='POST':
                    d=json.loads(r.post_data);sv['rec']=d['data'];sv['log']+=d['log'];out={'ok':True}
                else: out={'ok':True,'rows':[]} if 'a=words' in r.url else {'ok':True,'rec':sv['rec']}
                await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(out))
            async def ctx():
                c=await b.new_context();await c.route('https://script.google.com/**',h);await c.route('https://fonts.g**',lambda r:r.abort());await c.add_init_script("try{localStorage.setItem('shakai-gas','%s')}catch(e){}"%GAS);return c
            async def op(c,port):
                pg=await c.new_page();await pg.goto(f'http://localhost:{port}{path}');await pg.wait_for_timeout(1300);return pg
            clean=lambda r:{k:v for k,v in r.items() if k not in('savedAt','summary','logSent')}
            c0=await ctx();pg=await op(c0,8941);await pg.evaluate(seed);await pg.evaluate("pushSave()");old=json.loads(json.dumps(sv['rec']))
            # 新しい版：まっさらな端末で 読む → 保存
            c1=await ctx();pg=await op(c1,8940);await pg.evaluate("save();pushSave()");await pg.wait_for_timeout(500);print(game,'まっさらな端末で読む→保存 の ちがい:',diff(clean(old),clean(sv['rec']))[:5],'問題',len(old['rec']),'記録',len(old['log']))
            # もどした ときも 読める：新しい版で 保存した 記録を 前の版で 開く
            c2=await ctx();pg=await op(c2,8941);await pg.evaluate("save();pushSave()");await pg.wait_for_timeout(500);print(game,'前の版に もどしても 読めるか の ちがい:',diff(clean(old),clean(sv['rec']))[:5])
        await b.close()
asyncio.run(main())
