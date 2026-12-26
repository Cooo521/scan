import asyncio,json
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
async def fight(pg):
    await until(pg,"W.mons.length>0&&!W.busy",8000)
    await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()")
    ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000)
    await until(pg,"getComputedStyle(document.getElementById('qbox')).display!=='none'",15000);lab=await C(pg,"document.getElementById('qno')?document.getElementById('qno').textContent:''")
    ok2=await battle_through(pg);await pg.wait_for_timeout(700);return ok and ok2,lab
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.12)
        await C(pg,"Date.prototype.getHours=()=>12;S.days={};S.w={intro:1,m:'town',x:14,y:9,d:0,tr:Object.fromEntries(['g1','g2','h1','h1b','h2','h2b','h3','h3b','p1','p1b'].map(k=>[k,today()]))};CKEY.forEach(k=>{S.course[k].gym=0;S.course[k].since=0});save();goHome()");await pg.wait_for_timeout(400)
        print('1 とびら',(await pg.inner_text('.hs.go')).replace('\n',' '));await pg.click('.hs.go');await pg.wait_for_timeout(900)
        print('  世界へ',await C(pg,"[W.on,!!W.dlg,document.getElementById('wName').textContent,document.getElementById('wTrip').textContent]"));await pg.screenshot(path='k_intro.png');await dlg_done(pg)
        await C(pg,"wLoad('g1',10,8,0);wHud()");await pg.wait_for_timeout(400)
        d0=await C(pg,"dayN()");r=await fight(pg);print('2 1回目',r,await C(pg,"JSON.stringify([S.w.lap.c,dayN(),[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"));await pg.screenshot(path='k_hud.png');await pg.wait_for_timeout(2800)
        r=await fight(pg);await pg.wait_for_timeout(300);print('  2回目',r,await C(pg,"JSON.stringify([S.w.lap.c,dayN(),W.mons.length,document.getElementById('wTrip').textContent,document.getElementById('wInfo').textContent,[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"));await pg.screenshot(path='k_closed.png')
        await pg.wait_for_timeout(3200);print('  もう 出ない',await C(pg,"[W.mons.length,wOpenNow('g'),!!wSight()]"))
        await C(pg,"delete S.w.tr.g1;wLoad('g1',21,8,3)");await pg.keyboard.press('Space');await pg.wait_for_timeout(500);print('  トレーナー',await C(pg,"document.getElementById('wText').textContent"));await dlg_done(pg)
        # 3. のこり4つの うち 3つを すませた ことにして、さいごの 1つ
        await C(pg,"['h1','h2','h3'].forEach(k=>S.w.lap.c[k]=10);wLoad('p1',12,8,0);wHud()");await pg.wait_for_timeout(400)
        it0=await C(pg,"[S.items.power+S.items.flute,S.exp]");r=await fight(pg);await pg.wait_for_timeout(2800);r2=await fight(pg);await pg.wait_for_timeout(400)
        print('3 さいごの道',r,r2,await C(pg,"JSON.stringify([S.w.lap,wTripDone(),document.getElementById('wTrip').textContent,[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"),it0,'→',await C(pg,"[S.items.power+S.items.flute,S.exp]"));await pg.screenshot(path='k_done.png')
        await pg.wait_for_timeout(3200);r=await fight(pg);print('  旅のあとは 3問',r,await C(pg,"[W.mons.length>=0,wOpenNow('p')]"))
        await C(pg,"goHome()");await C(pg,"wRoom()");await pg.wait_for_timeout(400);print('  とびら',(await pg.inner_text('.hs.go')).replace('\n',' '))
        # 4. 前の形で 2セット すんでいた日の 引きつぎ
        print('4 引きつぎ',await C(pg,"(()=>{S.days[today()]=2;delete S.w.lap;return JSON.stringify([wLapS().c,wTripN()]);})()"))
        # 5. ジム戦も 10問に 数える
        await C(pg,"S.days={};delete S.w.lap;S.course.h1.since=NEED;S.w={intro:1,m:'h1',x:25,y:5,d:3,tr:S.w.tr};wEnter()");await pg.wait_for_timeout(600);await dlg_done(pg);await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(160);await pg.keyboard.up('ArrowUp');await pg.wait_for_timeout(600);await pg.keyboard.press('Enter')
        ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000);ok2=await battle_through(pg);await pg.wait_for_timeout(500);await pg.click('#rBack');await pg.wait_for_timeout(900)
        print('5 ジム戦',ok,ok2,await C(pg,"JSON.stringify([S.w.lap.c,[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"))
        print('errors',errs);await b.close()
asyncio.run(main())
