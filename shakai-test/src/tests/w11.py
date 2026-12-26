import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
from w10 import walk,say_all,VAL
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.12)
        r=await pg.evaluate(VAL);print('\n'.join(x for x in r if x.startswith('NG') or x[:2] in('tg','cv')))
        await C(pg,"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{S.course[k].gym=1});S.w={intro:1,m:'th1',x:14,y:11,d:3};wEnter()");await pg.wait_for_timeout(1500);await dlg_done(pg)
        await pg.screenshot(path='c_town.png')
        await walk(pg,['ArrowUp']);await until(pg,"W.id==='cv_h1'&&!W.busy",6000);await pg.wait_for_timeout(1200);print('1 入る',await C(pg,"[W.id,W.p.x,W.p.y,W.mons.length,wPlace(),document.getElementById('wInfo').textContent]"));await pg.screenshot(path='c_in.png')
        await C(pg,"wLoad('cv_h1',11,5,0);wHud()");await pg.wait_for_timeout(700);await pg.screenshot(path='c_mid.png')
        # たたかい
        y0=await C(pg,"S.yen");await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()")
        ok=await until(pg,"getComputedStyle(document.getElementById('qbox')).display!=='none'",25000);ok2=await battle_through(pg);await pg.wait_for_timeout(900)
        print('2 たたかい',ok,ok2,await C(pg,"[W.id,S.yen]"),y0)
        # たからばこ
        await C(pg,"wLoad('cv_h1',21,2,2);wHud()");await pg.wait_for_timeout(500);await pg.keyboard.press('Space');await pg.wait_for_timeout(400);t=await say_all(pg);print('3 たからばこ',t,await C(pg,"S.yen"));await pg.screenshot(path='c_chest.png')
        await pg.keyboard.press('Space');await pg.wait_for_timeout(400);t=await say_all(pg);print('  2回目',t[:1])
        # 出る
        await C(pg,"wLoad('cv_h1',8,11,0)");await walk(pg,['ArrowDown']);await until(pg,"W.id==='th1'&&!W.busy",6000);print('4 出る',await C(pg,"[W.id,W.p.x,W.p.y]"))
        print('errors',errs);await b.close()
asyncio.run(main())
