import asyncio,json,sys
from playwright.async_api import async_playwright
GAS='https://script.google.com/macros/s/T/exec'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for ver,port in (('前の版',8941),('直した版',8940)):
          for game,path,kid in (('社会','/shakai-test/','yuri'),('理科','/rika-quest/','yuri-rika')):
            O=f'http://localhost:{port}'
            async def case(name,steps,devs=1):
                sv={'rec':None,'log':[]};M={'work':.3,'reply':.3,'drop':0,'ng':0};errs=[];tasks=[]
                async def work(d,delay):
                    await asyncio.sleep(delay);sv['rec']=d['data'];sv['log']+=[x['q'] for x in d['log']]
                async def h(route):
                    r=route.request
                    try:
                        if r.method=='POST':
                            d=json.loads(r.post_data)
                            if M['drop']>0: M['drop']-=1;await route.abort();return
                            if M['ng']>0: M['ng']-=1;out={'ok':False,'error':'x'}
                            else:
                                t=asyncio.create_task(work(d,M['work']));tasks.append(t);await asyncio.sleep(M['work']+M['reply']);out={'ok':True}
                        else: out={'ok':True,'rows':[]} if 'a=words' in r.url else {'ok':True,'rec':sv['rec']}
                        await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(out))
                    except Exception: pass
                ctxs=[]
                for i in range(devs):
                    c=await b.new_context(storage_state={'cookies':[],'origins':[{'origin':O,'localStorage':[{'name':'shakai-gas','value':GAS}]}]});await c.route('https://script.google.com/**',h);await c.route('https://fonts.g**',lambda r:r.abort());ctxs.append(c)
                async def op(i=0):
                    pg=await ctxs[i].new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.goto(O+path);await pg.wait_for_timeout(900);return pg
                add=lambda pg,names:pg.evaluate("(n)=>{for(const q of n)queueLog({t:Date.now(),q});save();}",names)
                want=await steps(op,add,M);await asyncio.sleep(.2)
                ok=sorted(sv['log'])==sorted(want);print('OK ' if ok and not errs else 'NG ',ver,game,name,'| 書かれた',len(sv['log']),'/',len(want),errs[:1])
                for c in ctxs: await c.close()
            async def normal(op,add,M):
                pg=await op();await add(pg,['a','b']);await pg.evaluate("pushSave()");await add(pg,['c']);await pg.evaluate("pushSave()");await pg.close();pg=await op();await pg.wait_for_timeout(2500);return['a','b','c']
            async def twice(op,add,M):
                pg=await op();await add(pg,['a','b']);await pg.evaluate("Promise.all([pushSave(),pushSave()])");return['a','b']
            async def closed(op,add,M):
                M['work']=.3;M['reply']=3;pg=await op();await add(pg,['a','b']);await pg.evaluate("pushSave();0");await pg.wait_for_timeout(800);await pg.close();M['reply']=.3
                pg=await op();await add(pg,['c']);await pg.evaluate("pushSave()");await pg.wait_for_timeout(1500);return['a','b','c']
            async def inflight(op,add,M):
                M['work']=4;M['reply']=3;pg=await op();await add(pg,['a','b']);await pg.evaluate("pushSave();0");await pg.wait_for_timeout(200);await pg.close();M['work']=.3;M['reply']=.3
                pg=await op();await add(pg,['c']);await pg.evaluate("pushSave()");await pg.wait_for_timeout(1500);return['a','b','c']
            async def ng(op,add,M):
                pg=await op();await add(pg,['a','b']);M['ng']=1;await pg.evaluate("pushSave()");await pg.evaluate("pushSave()");return['a','b']
            async def two(op,add,M):
                A=await op(0);await add(A,['a']);await A.evaluate("pushSave()");await A.close();B=await op(1);await add(B,['b']);await B.evaluate("pushSave()");await B.close();A=await op(0);await add(A,['c']);await A.evaluate("pushSave()");await A.wait_for_timeout(1000);return['a','b','c']
            L=[('返事の前に閉じた',closed)] if ver=='前の版' else [('ふつうに2回送る',normal),('同時に2回送る',twice),('返事の前に閉じた',closed),('書きこみの途中に開き直した',inflight),('Google側の失敗→送り直す',ng),('2台で交代',two)]
            for n,f in L: await case(n,f)if n!='2台で交代' else await case(n,f,2)
            if ver=='直した版':
                async def drop(op,add,M):   # 送れていない（40秒 待ってから 送り直す）
                    pg=await op();await add(pg,['a','b']);M['drop']=1;await pg.evaluate("pushSave()");await pg.evaluate("lsSet(SENT,String(Date.now()-60000))");await pg.evaluate("pushSave()");return['a','b']
                await case('電波が切れて届かなかった→送り直す',drop)
        await b.close()
asyncio.run(main())
