import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
from w10 import walk,VAL
async def talk(pg,n=30):
    out=[]
    for i in range(n):
        if not await C(pg,"!!W.dlg"): break
        if await C(pg,"document.querySelectorAll('.wopt').length>0"): break
        t=await C(pg,"(document.getElementById('wName').textContent||'')+'：'+document.getElementById('wText').textContent")
        await pg.keyboard.press('Space');await pg.wait_for_timeout(110)
        t2=await C(pg,"W.dlg?document.getElementById('wText').textContent:''")
        if t2 and (not out or out[-1]!=t2): out.append(t2.replace('\n',' '))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(130)
    return out
async def fight(pg,wrong=0):
    await C(pg,f"window.__wrong={wrong};window.__bad={{}};window.__k=0")
    ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')&&getComputedStyle(document.getElementById('qbox')).display!=='none'",25000)
    n=await C(pg,"document.getElementById('qno')?document.getElementById('qno').textContent:''")
    ok2=await battle_through(pg);await pg.wait_for_timeout(900);return ok and ok2
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.1)
        r=await pg.evaluate(VAL);print('\n'.join(x for x in r if x.startswith('NG') or x[:3] in('aji','tow')))
        await C(pg,"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{S.course[k].gym=1});S.st={g:{}};S.w={intro:1,m:'town',x:15,y:8,d:2};wEnter()");await pg.wait_for_timeout(3400);await dlg_done(pg)
        print('0 さそい',await C(pg,"[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)"));await pg.screenshot(path='s_town.png')
        # ハカセ
        await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('1 ハカセ',len(t),t[:2],await C(pg,"S.st.intro"))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('  2回目',t)
        await C(pg,"wMenu(true);wMenuGo(10)");await pg.wait_for_timeout(300);t=await talk(pg);print('  メニュー',t)
        # アジト（まだ 入れない）
        await C(pg,"wLoad('town',10,11,3)");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('2 アジト前',t,await C(pg,"W.id"))
        # こまった人 → したっぱ（まける → かつ）
        await C(pg,"wLoad('tg',17,11,3)");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('3 こまった人',t)
        await C(pg,"wLoad('cv_g',20,2,2);wHud()");await pg.wait_for_timeout(700);await pg.screenshot(path='s_grunt.png');print('  したっぱ',await C(pg,"W.npcs.map(n=>[n.name,n.x,n.y])"))
        y0=await C(pg,"S.yen");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);ok=await fight(pg,1);await pg.wait_for_timeout(500);t2=await talk(pg)
        print('  まけ',ok,t2,await C(pg,"[JSON.stringify(S.st),W.npcs.length,W.id]"))
        await pg.screenshot(path='s_b.png')
        await C(pg,"wLoad('cv_g',22,3,3);wHud()");await pg.wait_for_timeout(500);await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('  たからばこから',t[:1]);ok=await fight(pg,0);await pg.wait_for_timeout(500);t2=await talk(pg)
        print('  かち',ok,t2,await C(pg,"[JSON.stringify(S.st),W.npcs.length,S.yen]"),y0)
        await pg.keyboard.press('Space');await pg.wait_for_timeout(400);t=await talk(pg);print('  たからばこ',t)
        await C(pg,"wLoad('tg',17,11,3)");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('  こまった人（後）',t)
        # のこり 4人
        for k in ['h1','h2','h3','p']:
            await C(pg,f"wLoad('cv_{k}',20,2,2);wHud()");await pg.wait_for_timeout(500);await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await talk(pg);ok=await fight(pg,0);await pg.wait_for_timeout(500);t2=await talk(pg);print('4',k,ok,t2[-1:],await C(pg,"stN()"))
        # ハカセ → アジト
        await C(pg,"wLoad('town',15,8,2)");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('5 ハカセ',t)
        await C(pg,"wLoad('town',10,11,3)");await pg.keyboard.press('Space');await until(pg,"W.id==='ajito'&&!W.busy",6000);await pg.wait_for_timeout(900);await pg.screenshot(path='s_ajito.png');print('6 アジト',await C(pg,"[W.id,W.p.x,W.p.y,W.npcs.map(n=>n.name)]"))
        await walk(pg,['ArrowUp','ArrowUp']);print('  かんぶ1の前',await C(pg,"[W.p.x,W.p.y]"));await walk(pg,['ArrowUp']);print('  通れない',await C(pg,"[W.p.x,W.p.y]"))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await talk(pg);ok=await fight(pg,0);await pg.wait_for_timeout(500);t2=await talk(pg);print('  かんぶ1',ok,t2,await C(pg,"[S.st.a1,W.npcs.length]"))
        await C(pg,"wLoad('ajito',7,4,3)");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await talk(pg);ok=await fight(pg,0);await pg.wait_for_timeout(500);t2=await talk(pg);print('  かんぶ2',ok,t2,await C(pg,"[S.st.a2,W.npcs.length]"))
        await C(pg,"wLoad('ajito',7,2,3)");await pg.wait_for_timeout(400);await pg.screenshot(path='s_boss.png');await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('7 ボス',t);
        await until(pg,"document.getElementById('s-battle').classList.contains('on')&&getComputedStyle(document.getElementById('qbox')).display!=='none'",25000);await pg.screenshot(path='s_bossb.png')
        ok=await fight(pg,0);await pg.wait_for_timeout(2600);t2=await talk(pg,40);print('  かち',ok,t2)
        print('  あと',await C(pg,"JSON.stringify([S.st,S.team,S.caught.omoikane,tLv('omoikane'),tMax('omoikane'),S.yen])"))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await talk(pg);print('  もとボス',t)
        await C(pg,"wLeave(()=>show('zukan'))");await pg.wait_for_timeout(600);await pg.screenshot(path='s_zukan.png');await C(pg,"zDetail('omoikane')");await pg.wait_for_timeout(500);await pg.screenshot(path='s_zd.png')
        await C(pg,"goHome()");await pg.wait_for_timeout(500);await C(pg,"wMenu(true);wMenuGo(0)");await pg.wait_for_timeout(600);await pg.screenshot(path='s_team.png')
        print('errors',errs);await b.close()
if __name__=='__main__':asyncio.run(main())
