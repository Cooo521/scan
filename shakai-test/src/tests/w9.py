import asyncio,json
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
async def fight(pg,shot=None,sw=None):
    await until(pg,"W.mons.length>0&&!W.busy",8000)
    await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()")
    ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000)
    await until(pg,"getComputedStyle(document.getElementById('qbox')).display!=='none'",20000)
    if shot: await pg.screenshot(path=shot)
    if sw: await pg.click('#swBtn')
    ok2=await battle_through(pg,sw);await pg.wait_for_timeout(700);return ok and ok2
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.12)
        tr="Object.fromEntries(['g1','g2','h1','h1b','h2','h2b','h3','h3b','p1','p1b'].map(k=>[k,today()]))"
        print('0 はじめ',await C(pg,"JSON.stringify([S.team,tLv('P'),tMax('P'),Object.keys(S.caught).length])"))
        await C(pg,f"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{{S.course[k].gym=0}});S.w={{intro:1,m:'h1',x:10,y:8,d:0,tr:{tr}}};wEnter()");await pg.wait_for_timeout(700);await dlg_done(pg)
        # 1. 手持ちの画面
        mons=await C(pg,"ALLMON.filter(id=>S.caught[id]&&!STARTERS.includes(id))");h1m=await C(pg,"ALLMON.filter(id=>S.caught[id]&&tCourse(id)==='h1')");gm=await C(pg,"ALLMON.filter(id=>S.caught[id]&&tCourse(id)==='g')")
        print('1 つかまえた',len(mons),'古代',h1m[:3],'地理',gm[:3])
        await C(pg,"wMenu(true);wMenuGo(0)");await pg.wait_for_timeout(500);await pg.screenshot(path='p_team0.png')
        await pg.click(f".tbx[onclick*=\"'{gm[0]}'\"]");await pg.click(f".tbx[onclick*=\"'{h1m[0]}'\"]");await pg.wait_for_timeout(300)
        print('  足した',await C(pg,"JSON.stringify(S.team)"));await pg.click('.tcard >> nth=1 >> text=せんとうに');await pg.wait_for_timeout(200);print('  せんとう',await C(pg,"JSON.stringify(S.team)"));await pg.screenshot(path='p_team1.png')
        await C(pg,"goHome()");await pg.wait_for_timeout(600);print('  もどる → 世界',await C(pg,"[document.getElementById('s-world').classList.contains('on'),W.id]"))
        # 2. とくいでない 先頭（地理）で 古代の道：ヒントと いれかえ
        await C(pg,"window.__wrong=0");d0=await C(pg,"JSON.stringify([S.mx,S.hp])");ok=await fight(pg,shot='p_b1.png',sw=True)
        print('2 いれかえ',ok,await C(pg,"JSON.stringify([S.mx,S.hp,S.tHint])"))
        # 3. ぜんぶ まちがい → HPが へる・たおれる・交代
        await pg.wait_for_timeout(2600);await C(pg,"window.__wrong=1;window.__bad={};window.__k=0");ok=await fight(pg);print('3 まちがい',ok,await C(pg,"JSON.stringify([S.team.map(x=>[x,tHp(x),tMax(x)])])"))
        await pg.wait_for_timeout(2600);ok=await fight(pg,shot='p_b3.png');print('  つづき',ok,await C(pg,"JSON.stringify([S.team.map(x=>[x,tHp(x),tMax(x)]),tAlive().length])"))
        await pg.wait_for_timeout(2600);ok=await fight(pg);await pg.wait_for_timeout(2600);ok=await fight(pg);print('  さらに',ok,await C(pg,"JSON.stringify([S.team.map(x=>[x,tHp(x)]),tAlive().length])"))
        # 4. 町で 回復
        await C(pg,"wLoad('town',8,5,0);wHud()");await pg.wait_for_timeout(1700);print('4 町で 回復',await C(pg,"JSON.stringify([S.team.map(x=>[x,tHp(x),tMax(x)]),[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"));await pg.screenshot(path='p_heal.png')
        # 5. レベル上げ
        await C(pg,f"S.mx['{h1m[0]}']={{e:5}};S.team=['{h1m[0]}','P'];window.__wrong=0;wLoad('h1',10,8,0)");await pg.wait_for_timeout(400);ok=await fight(pg);print('5 レベル',ok,await C(pg,f"JSON.stringify([S.mx['{h1m[0]}'],tLv('{h1m[0]}'),[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"))
        await C(pg,"wMenu(true);wMenuGo(0)");await pg.wait_for_timeout(500);await pg.screenshot(path='p_team2.png')
        print('errors',errs);await b.close()
asyncio.run(main())
