import asyncio,json
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        # A. 毎日 まず 1しゅう
        pg,errs=await page(b,fast=.12)
        await C(pg,"S.days={};save();goHome()");await pg.wait_for_timeout(400);print('A とびらの ことば',(await pg.inner_text('.hs.go')).replace('\n',' '))
        await pg.screenshot(path='g_room0.png',clip={'x':400,'y':0,'width':480,'height':720})
        await pg.click('.hs.go');await pg.wait_for_timeout(700);print('  おすと',await C(pg,"[W.on,document.getElementById('s-map').classList.contains('on')||document.getElementById('s-battle').classList.contains('on'),document.getElementById('s-world').classList.contains('on')]"))
        # 1しゅう（5セット）を さいごまで
        for i in range(9000):
            if await C(pg,"document.getElementById('s-result').classList.contains('on')"): break
            for t in ['つぎへ','出発','すすむ']:
                x=pg.locator(f'button:visible:has-text("{t}")')
                if await x.count():
                    try: await x.first.click(timeout=150)
                    except Exception: pass
            await pg.wait_for_timeout(50)
        print('  1しゅう後',await C(pg,"[dayN(),document.getElementById('rTitle')?document.getElementById('rTitle').textContent:'']"));await pg.click('#rBack');await pg.wait_for_timeout(500)
        print('  とびらの ことば',(await pg.inner_text('.hs.go')).replace('\n',' '));await pg.click('.hs.go');await pg.wait_for_timeout(900);print('  おすと 世界',await C(pg,"[W.on,document.getElementById('s-world').classList.contains('on')]"));await dlg_done(pg)
        # B. 関所（バッジなし → 通れない）
        await C(pg,"S.course.g.gym=0;S.course.g.since=0;wLoad('g1',27,8,2);wHud()");await pg.wait_for_timeout(300)
        await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(600);await pg.keyboard.up('ArrowRight');await pg.wait_for_timeout(400)
        print('B 関所',await C(pg,"[W.id,W.p.x,W.p.y,!!W.dlg,document.getElementById('wText').textContent.replace(/\\n/g,' ')]"));await pg.screenshot(path='g_gate.png');await dlg_done(pg)
        await C(pg,"S.course.g.gym=1;wLoad('g1',27,8,2);wHud()");await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(700);await pg.keyboard.up('ArrowRight');await until(pg,"W.id==='g2'&&!W.busy");print('  バッジあり →',await C(pg,"[W.id,W.p.x,W.p.y,wPlace(),W.mons.length]"))
        await C(pg,"wLoad('g1',10,8,0)");await pg.wait_for_timeout(300);print('  クリアした道の モンスター',await C(pg,"[W.mons.length,wLive(),document.getElementById('wInfo').textContent]"))
        # C. トレーナー（目が あうと しょうぶ）
        await C(pg,"S.course.g.gym=0;S.w.tr={};wLoad('g1',19,9,2);wHud()");await pg.wait_for_timeout(300);st0=await C(pg,"JSON.stringify([S.log.length,S.exp,Object.values(S.caught).reduce((a,b)=>a+b,0)])")
        await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(450);await pg.keyboard.up('ArrowRight')
        ok=await until(pg,"!!W.dlg",6000);await pg.wait_for_timeout(300);await pg.screenshot(path='g_tr1.png');print('C トレーナー',ok,await C(pg,"[W.p.x,W.p.y,document.getElementById('wName').textContent,W.npcs.find(n=>n.tr).x,W.npcs.find(n=>n.tr).y]"));await dlg_done(pg)
        ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000);await pg.wait_for_timeout(2600);await pg.screenshot(path='g_tr2.png');ok2=await battle_through(pg);await pg.wait_for_timeout(600)
        print('  しょうぶ',ok,ok2,st0,'→',await C(pg,"JSON.stringify([S.log.length,S.exp,Object.values(S.caught).reduce((a,b)=>a+b,0),S.w.tr,(W.q.g||{qs:[]}).qs.length])"),await C(pg,"[!!W.dlg,document.getElementById('wText').textContent]"));await dlg_done(pg)
        await C(pg,"wLoad('g1',19,9,2)");await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(450);await pg.keyboard.up('ArrowRight');await pg.wait_for_timeout(900);print('  2回目は 出ない',await C(pg,"[!!W.dlg,W.busy,W.p.x]"))
        # D. ライバル
        await C(pg,"wLoad('town',26,12,3)");await pg.wait_for_timeout(300);await pg.keyboard.press('Space');await pg.wait_for_timeout(500);await dlg_done(pg,pick=0)
        ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000);await pg.wait_for_timeout(2600);await pg.screenshot(path='g_rival.png');d0=await C(pg,"JSON.stringify([S.course.g,S.days[today()]])");ok2=await battle_through(pg);await pg.wait_for_timeout(600)
        print('D ライバル',ok,ok2,d0,'→',await C(pg,"JSON.stringify([S.course.g,S.days[today()],S.w.tr.rival])"),await C(pg,"document.getElementById('wText').textContent"));await dlg_done(pg)
        await pg.keyboard.press('Space');await pg.wait_for_timeout(500);print('  2回目',await C(pg,"document.getElementById('wText').textContent"));await dlg_done(pg)
        # E. とびらの えらび・リーグの案内人
        await C(pg,"S.course.h1.gym=1;wLoad('town',8,3,3)");await pg.wait_for_timeout(300);await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(160);await pg.keyboard.up('ArrowUp');await pg.wait_for_timeout(500);await pg.screenshot(path='g_pick.png')
        print('E えらび',await C(pg,"[...document.querySelectorAll('.wopt')].map(b=>b.textContent)"));await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Enter');await until(pg,"W.id==='h1b'&&!W.busy");print('  →',await C(pg,"[W.id,W.p.x,W.p.y,wPlace()]"))
        await C(pg,"wLoad('town',17,18,0)");await pg.wait_for_timeout(300);await pg.keyboard.press('Space');await pg.wait_for_timeout(500);print('  案内人',await C(pg,"document.getElementById('wText').textContent.replace(/\\n/g,' ')"));await dlg_done(pg);await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await dlg_done(pg)
        print('errors',errs);await b.close()
asyncio.run(main())
