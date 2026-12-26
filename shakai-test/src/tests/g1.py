import asyncio,json,re,openpyxl,sys
from playwright.async_api import async_playwright
src=open('/home/claude/v2/index.html',encoding='utf8').read()
src2=re.sub(r"const sleep=ms=>new Promise\(r=>setTimeout\(r,ms\)\)","const sleep=ms=>new Promise(r=>setTimeout(r,ms*(window.__fast||1)))",src);assert src!=src2
open('/tmp/gym_fast.html','w',encoding='utf8').write(src2)
wb=openpyxl.load_workbook('/home/claude/dbg/now.xlsx',read_only=True)
d=[r for r in wb['データ'].iter_rows(values_only=True) if r[0]=='yuri'][0]
REC=json.loads(''.join(str(d[3+i])[2:] for i in range(int(d[2]))));REC['manual']=False;REC['days']={}
async def page(b,state,fast=0.12):
    pg=await (await b.new_context(viewport={'width':412,'height':880})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    if state is not None: await pg.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('shakai_test_v1',%s)}}catch(e){}"%json.dumps(json.dumps(state)))
    await pg.add_init_script(open('/home/claude/rika/fake.js').read()+";window.__fast=%s;"%fast)
    await pg.goto('file:///tmp/gym_fast.html');await pg.wait_for_timeout(900)
    await pg.evaluate("window.__wrong=0;window.__delay=120")
    return pg,errs
async def play(pg,shots=None,maxit=9000):
    seen=set()
    for i in range(maxit):
        if await pg.evaluate("document.getElementById('s-result').classList.contains('on')"): return True
        msg=await pg.evaluate("(document.getElementById('msg')||{}).textContent||''")
        if shots:
            for key,fn in list(shots.items()):
                if key in msg and key not in seen: seen.add(key);await pg.wait_for_timeout(120);await pg.screenshot(path=fn)
        for t in ['つぎへ']:
            x=pg.locator(f'#btns button:has-text("{t}")')
            if await x.count():
                try: await x.first.click(timeout=200)
                except Exception: pass
        await pg.wait_for_timeout(40)
    return False
