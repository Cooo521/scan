import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
from w10 import walk
from w12 import talk
async def opts(pg):
    await until(pg,"document.querySelectorAll('.wopt').length>0",5000);return await C(pg,"[...document.querySelectorAll('.wopt')].map(b=>b.textContent.trim())")
async def pick(pg,i):
    await until(pg,"document.querySelectorAll('.wopt').length>0",5000);await C(pg,f"document.querySelectorAll('.wopt')[{i}].click();0");await pg.wait_for_timeout(250)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.1)
        tr="Object.fromEntries(['g1','g2','h1','h1b','h2','h2b','h3','h3b','p1','p1b'].map(k=>[k,today()]))"
        await C(pg,f"Date.prototype.getHours=()=>12;window.__shiny=1;CKEY.forEach(k=>{{S.course[k].gym=1}});S.st={{g:{{}},intro:1}};S.w={{intro:1,m:'g2',x:10,y:8,d:0,tr:{tr}}};wEnter()");await pg.wait_for_timeout(3200);await dlg_done(pg)
        print('1 色ちがい',await C(pg,"W.mons.map(m=>[m.id,m.shiny])"));await pg.screenshot(path='y_world.png')
        y0=await C(pg,"S.yen");await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()");await until(pg,'!!W.dlg',15000);await pg.screenshot(path='y_meet.png');t=await talk(pg);print('  出会い',t)
        await until(pg,"document.getElementById('s-battle').classList.contains('on')&&getComputedStyle(document.getElementById('qbox')).display!=='none'",25000);await pg.wait_for_timeout(500);await pg.screenshot(path='y_battle.png')
        ok=await battle_through(pg);await pg.wait_for_timeout(1200)
        sid=await C(pg,"Object.keys(S.shiny)[0]");print('  ゲット',ok,await C(pg,"JSON.stringify([S.shiny,S.shOn,S.yen])"),y0,await C(pg,"[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)"))
        await C(pg,f"S.team=['{sid}','P'];wLeave(()=>show('zukan'));drawZukan();zDetail('{sid}')");await pg.wait_for_timeout(700);await pg.screenshot(path='y_zd.png')
        await C(pg,"$('zd').classList.remove('on');goHome()");await pg.wait_for_timeout(600);await C(pg,"window.__shiny=0;W.mons=[];wStep(2);0");await pg.wait_for_timeout(700);await C(pg,"wStep(2);0");await pg.wait_for_timeout(600);await pg.screenshot(path='y_follow.png')
        # きせかえ
        await C(pg,"S.yen=1000;wLoad('town',20,19,2)");await pg.wait_for_timeout(400);await C(pg,"(()=>{const n=W.npcs.find(n=>n.shop);n.walk=0;W.p.x=W.p.fx=n.x-1;W.p.y=W.p.fy=n.y;W.p.dir=2;})()");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await talk(pg)
        print('2 おみせ',await opts(pg));await pick(pg,1);o=await opts(pg);print('  ふく',o);await pick(pg,0);t=await talk(pg);print('  買う',t,await C(pg,"JSON.stringify([S.own,S.wear,S.yen])"))
        await pick(pg,0);t=await talk(pg);print('  もう一度',t);await pick(pg,6);t=await talk(pg);print('  ぼうし',t,await C(pg,"JSON.stringify([S.own,S.wear,S.yen])"));await pick(pg,7);t=await talk(pg);print('  たりない',t)
        await pick(pg,8);await talk(pg);await pg.wait_for_timeout(400);await C(pg,"W.p.dir=0");await pg.wait_for_timeout(300);await pg.screenshot(path='y_dress.png')
        await C(pg,"wMenu(true)");await pg.wait_for_timeout(300);await pg.screenshot(path='y_menu.png');await C(pg,"wMenuGo(11)");o=await opts(pg);print('3 きせかえ',o);await pick(pg,0);o=await opts(pg);print('  →',o,await C(pg,"JSON.stringify(S.wear)"));await pick(pg,len(o)-1)
        await pg.wait_for_timeout(300);await pg.screenshot(path='y_dress2.png')
        print('errors',errs);await b.close()
asyncio.run(main())
