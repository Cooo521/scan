import asyncio,json
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.15)
        await C(pg,"S.w={m:'g1',x:27,y:3,d:3,intro:1};wEnter()");await pg.wait_for_timeout(700)
        it0=await C(pg,"S.items.power+S.items.flute");await pg.keyboard.press('Space');await pg.wait_for_timeout(500);await pg.screenshot(path='c_chest.png');await dlg_done(pg)
        print('たからばこ',it0,'→',await C(pg,"S.items.power+S.items.flute"),await C(pg,"JSON.stringify(S.w.ch)"))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(400);print('  2回目',await C(pg,"document.getElementById('wText').textContent.replace(/\\n/g,' ')"));await dlg_done(pg)
        # ふえ
        await C(pg,"S.items.flute=2;wMenu(true);wMenuGo(5)");await pg.wait_for_timeout(400);print('ふえ',await C(pg,"document.getElementById('wText').textContent.replace(/\\n/g,' ')"));n0=await C(pg,"W.mons.filter(m=>m.rare).length");await pg.keyboard.press('Enter');await pg.wait_for_timeout(600);print('  めずらしい',n0,'→',await C(pg,"W.mons.filter(m=>m.rare).length"),await C(pg,"S.items.flute"))
        # 速さ
        t=await C(pg,"(()=>{let a=performance.now();for(let i=0;i<120;i++){wUpdate(.016);wDraw();}return (performance.now()-a)/120;})()");print('1コマの時間 %.2f ms'%t)
        for mid,x,y in [('town',6,12),('h1',18,6),('h3',14,8),('p1',14,6),('g1',10,11)]:
            await C(pg,f"wLoad('{mid}',{x},{y},0);wHud();wBanner()");await pg.wait_for_timeout(900);await pg.screenshot(path=f'n_{mid}.png')
        # 汽車
        await C(pg,"wLoad('h3',14,8,0);W.train.t=0");ok=await until(pg,"W.train.on&&W.train.x>8",12000);await pg.screenshot(path='n_train.png');print('汽車',ok,await C(pg,"[W.train.x.toFixed(1),wFree(14,6,'p')]"))
        print('errors',errs)
        # スマホ（たて長）
        pg2,errs2=await page(b,w=412,h=780,fast=.15)
        await C(pg2,"S.w={m:'town',x:14,y:12,d:0,intro:1};wEnter()");await pg2.wait_for_timeout(900);await pg2.screenshot(path='n_phone.png')
        await pg2.mouse.click(300,300);await pg2.wait_for_timeout(1500);print('スマホ：タップで 歩く',await C(pg2,"[W.p.x,W.p.y,W.Z]"),errs2)
        await C(pg2,"wLoad('h1',14,8,0)");await pg2.wait_for_timeout(500);await C(pg2,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()");await until(pg2,"document.getElementById('s-battle').classList.contains('on')",15000);await pg2.wait_for_timeout(1200);await pg2.screenshot(path='n_phone_b.png')
        await b.close()
asyncio.run(main())
