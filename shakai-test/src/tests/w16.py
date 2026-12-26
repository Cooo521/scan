import asyncio,sys,re
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C
src=open('/home/claude/gt/g1.py',encoding='utf8').read();a=src.index('async def play');b=src.index('\nasync def ',a+10) if '\nasync def ' in src[a+10:] else len(src)
exec(src[a:b])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.1)
        await C(pg,"Date.prototype.getHours=()=>12;S.days={};S.w={intro:1,m:'town',x:14,y:9,d:0};CKEY.forEach(k=>{S.course[k].gym=0;S.course[k].since=0});save();goHome()");await pg.wait_for_timeout(500)
        print('1 とびら',(await pg.inner_text('.hs.go')).replace('\n',' '));await pg.screenshot(path='g_home0.png')
        await C(pg,"S.days[today()]=2;goHome()");await pg.wait_for_timeout(300);print('  とちゅう',(await pg.inner_text('.hs.go')).replace('\n',' '));await C(pg,"S.days={};goHome()");await pg.wait_for_timeout(300)
        await pg.click('.hs.go');await pg.wait_for_timeout(900)
        print('  おすと',await C(pg,"[W.on,document.getElementById('s-world').classList.contains('on'),[...document.querySelectorAll('.screen.on')].map(e=>e.id)]"));await pg.screenshot(path='g_go.png')
        ok=await play(pg,{});print('2 5セット',ok,await C(pg,"[dayN(),seq().length]"),await pg.inner_text('#rTitle'))
        await C(pg,"goHome()");await pg.wait_for_timeout(500);print('3 とびら',(await pg.inner_text('.hs.go')).replace('\n',' '));await pg.screenshot(path='g_home1.png')
        await pg.click('.hs.go');await pg.wait_for_timeout(1200);await dlg_done(pg)
        print('  世界へ',await C(pg,"[W.on,document.getElementById('s-world').classList.contains('on'),getComputedStyle(document.getElementById('wTrip')).display,wTripDone()]"));await pg.screenshot(path='g_world.png')
        await C(pg,"CKEY.forEach(k=>{S.course[k].gym=0});wLoad('h1',10,8,0);wHud()");await pg.wait_for_timeout(600);print('  モンスター',await C(pg,"[W.mons.length,wOpenNow('h1'),document.getElementById('wInfo').textContent]"))
        # 日づけが かわった
        await C(pg,"S.days={};0");ok=await until(pg,"!!W.dlg",4000);t=await C(pg,"document.getElementById('wText').textContent");await pg.screenshot(path='g_newday.png')
        for i in range(6):
            if not await C(pg,"!!W.dlg"): break
            await pg.keyboard.press('Space');await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(500);print('4 つぎの日',ok,t,await C(pg,"[W.on,[...document.querySelectorAll('.screen.on')].map(e=>e.id)]"),(await pg.inner_text('.hs.go')).replace('\n',' '))
        print('errors',errs);await b.close()
asyncio.run(main())
