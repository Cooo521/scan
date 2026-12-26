import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
from w12 import talk
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.1)
        await C(pg,"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{S.course[k].gym=1});S.st={g:{},intro:1};S.w={intro:1,m:'cv_h2',x:20,y:2,d:2};wEnter()");await pg.wait_for_timeout(3000);await dlg_done(pg)
        await C(pg,"window.__wrong=0;window.__bad={};window.__k=0;window.__r=null;const _b=battle;battle=async(...a)=>{const r=await _b(...a);r.win=false;window.__r={win:r.win,okN:r.okN,rw:r.rw};return r;};0")
        y0=await C(pg,"S.yen");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await talk(pg)
        await until(pg,"document.getElementById('s-battle').classList.contains('on')&&getComputedStyle(document.getElementById('qbox')).display!=='none'",25000)
        ok=await battle_through(pg);await pg.wait_for_timeout(900);t=await talk(pg)
        print('まけ',ok,await C(pg,"JSON.stringify(window.__r)"),t,await C(pg,"[JSON.stringify(S.st.g),W.npcs.length,S.yen]"),y0)
        print('errors',errs);await b.close()
asyncio.run(main())
