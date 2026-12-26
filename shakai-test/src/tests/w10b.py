import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C
from w10 import walk
async def to_choice(pg):
    seen=[]
    for i in range(14):
        if await C(pg,"document.querySelectorAll('.wopt').length>0"): return seen
        t=await C(pg,"W.dlg?document.getElementById('wText').textContent:''")
        if t and (not seen or seen[-1]!=t): seen.append(t)
        if not await C(pg,"!!W.dlg"): return seen
        await pg.keyboard.press('Space');await pg.wait_for_timeout(180)
    return seen
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.12)
        await C(pg,"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{S.course[k].gym=1});S.w={intro:1,m:'tg',x:14,y:5,d:3};S.yen=400;wEnter()");await pg.wait_for_timeout(1500);await dlg_done(pg)
        await walk(pg,['ArrowUp','ArrowUp','ArrowUp']);await until(pg,"W.id==='in_shop'&&!W.busy",6000);await pg.wait_for_timeout(500)
        await walk(pg,['ArrowUp']);await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await to_choice(pg);await pg.screenshot(path='t_shop.png')
        print('えらぶ',await C(pg,"[...document.querySelectorAll('.wopt')].map(b=>b.textContent)"))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(250);t=await to_choice(pg);print('おにぎり',t,await C(pg,"[S.yen,JSON.stringify(S.items)]"))
        await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Space');await pg.wait_for_timeout(250);t=await to_choice(pg);print('まが玉',t,await C(pg,"[S.yen,JSON.stringify(S.items)]"))
        await pg.keyboard.press('ArrowDown');await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Space');await pg.wait_for_timeout(250);t=await to_choice(pg);print('ふえ（たりない）',t,await C(pg,"[S.yen,JSON.stringify(S.items)]"))
        await pg.keyboard.press('ArrowUp');await pg.keyboard.press('Space');await pg.wait_for_timeout(250);t=await to_choice(pg);print('やめる',t,await C(pg,"[!!W.dlg,S.yen]"))
        await walk(pg,['ArrowDown','ArrowDown']);await until(pg,"W.id==='tg'&&!W.busy",6000);print('出る',await C(pg,"[W.id,W.p.x,W.p.y]"))
        # ハカタの 行商人
        await C(pg,"wLoad('town',20,19,2);wHud()");await pg.wait_for_timeout(500);await C(pg,"(()=>{const n=W.npcs.find(n=>n.shop);n.walk=0;W.p.x=W.p.fx=n.x-1;W.p.y=W.p.fy=n.y;W.p.dir=2;})()");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await to_choice(pg)
        print('行商人',await C(pg,"[...document.querySelectorAll('.wopt')].map(b=>b.textContent).length"));await pg.screenshot(path='t_town.png')
        print('errors',errs);await b.close()
asyncio.run(main())
