import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.3)
        await C(pg,"Date.prototype.getHours=()=>12;S.w={m:'town',x:13,y:9,d:0,intro:1};wEnter()");await pg.wait_for_timeout(3400)
        await pg.keyboard.down('ArrowDown');await pg.wait_for_timeout(420);await pg.keyboard.up('ArrowDown');await pg.wait_for_timeout(300);await pg.screenshot(path='f1.png')
        await C(pg,"wLoad('h1',14,8,2);wHud()");await pg.wait_for_timeout(500);await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(380);await pg.keyboard.up('ArrowRight');await pg.wait_for_timeout(300);await pg.screenshot(path='f2.png')
        await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()");await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000);await until(pg,"getComputedStyle(document.getElementById('qbox')).display!=='none'",15000);await pg.wait_for_timeout(60);await pg.screenshot(path='f3.png')
        for i in range(600):
            if await C(pg,"document.getElementById('s-world').classList.contains('on')"): break
            x=pg.locator('#btns button:has-text("つぎへ")')
            if await x.count():
                try: await x.first.click(timeout=200)
                except Exception: pass
            await pg.wait_for_timeout(60)
        await C(pg,"wLoad('h3',14,8,3);W.train.t=0;wHud()");await until(pg,"W.train.on&&W.train.x>9",12000);await pg.screenshot(path='f4.png')
        print(errs);await b.close()
asyncio.run(main())
