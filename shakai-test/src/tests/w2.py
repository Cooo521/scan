import asyncio,json
from playwright.async_api import async_playwright
from w1 import page
C=lambda pg,e:pg.evaluate(e)
async def until(pg,cond,ms=20000,step=60):
    for i in range(ms//step):
        if await C(pg,cond): return True
        await pg.wait_for_timeout(step)
    return False
async def dlg_done(pg,pick=None):
    for i in range(60):
        if not await C(pg,"!!W.dlg"): return
        if pick is not None and await C(pg,"!!(W.dlg&&W.dlg.move)"):
            if pick==1: await pg.keyboard.press('ArrowDown')
            await pg.keyboard.press('Enter');await pg.wait_for_timeout(150);continue
        await pg.keyboard.press('Space');await pg.wait_for_timeout(120)
async def battle_through(pg,sw=None):
    for i in range(3000):
        if await C(pg,"document.getElementById('s-world').classList.contains('on')||document.getElementById('s-result').classList.contains('on')"): return True
        if sw:
            y=pg.locator('#btns button.small:not(:has-text("やめる")):not(:has-text("いまのは")):not(:has-text("除外"))')
            if await y.count() and await pg.evaluate("document.getElementById('msg').textContent.includes('いれかえる')"):
                try: await y.first.click(timeout=200)
                except Exception: pass
        x=pg.locator('#btns button:has-text("つぎへ")')
        if await x.count():
            try: await x.first.click(timeout=200)
            except Exception: pass
        await pg.wait_for_timeout(50)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.15)
        # 1. へやの「そとへ 出る」から 入る
        await C(pg,"goHome()");await pg.wait_for_timeout(400);await pg.screenshot(path='t_room.png')
        await pg.click('.hs.go');await pg.wait_for_timeout(900);print('1 世界に 入った',await C(pg,"[W.on,W.id,W.p.x,W.p.y,!!W.dlg]"))
        await pg.screenshot(path='t_intro.png');await dlg_done(pg)
        # 2. キーボードで 歩く（下へ1、右へ4）
        await pg.keyboard.down('ArrowDown');await pg.wait_for_timeout(260);await pg.keyboard.up('ArrowDown');await pg.wait_for_timeout(250)
        await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(900);await pg.keyboard.up('ArrowRight');await pg.wait_for_timeout(300)
        print('2 歩いた',await C(pg,"[W.p.x,W.p.y,W.p.dir,W.fo.show,W.fo.x,W.fo.y]"));await pg.screenshot(path='t_walk.png')
        # 3. かべに ぶつかる・人と 話す
        await C(pg,"wLoad('town',7,12,3)");await pg.wait_for_timeout(200);await pg.keyboard.press('Space');await pg.wait_for_timeout(700);print('3 話す',await C(pg,"[!!W.dlg,document.getElementById('wName').textContent,document.getElementById('wText').textContent]"));await pg.screenshot(path='t_talk.png');await dlg_done(pg)
        # 4. マウスで 遠くへ／人を クリック
        await C(pg,"wClick(20,13)");ok=await until(pg,"W.p.x===20&&W.p.y===13&&!W.p.mv");print('4 クリックで 歩く',ok,await C(pg,"[W.p.x,W.p.y]"))
        await C(pg,"wClick(24,11)");ok=await until(pg,"!!W.dlg");print('  人を クリック → 話す',ok,await C(pg,"document.getElementById('wName').textContent"));await dlg_done(pg)
        await C(pg,"wClick(22,10)");ok=await until(pg,"document.getElementById('s-dojo').classList.contains('on')");print('  道場を クリック → 道場の画面',ok);await pg.wait_for_timeout(300)
        await C(pg,"goHome()");await pg.wait_for_timeout(500);print('  もどる → 世界',await C(pg,"[document.getElementById('s-world').classList.contains('on'),W.p.x,W.p.y]"))
        # 5. 時代のとびら
        await C(pg,"wLoad('town',8,3,3)");await pg.wait_for_timeout(200);await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(160);await pg.keyboard.up('ArrowUp');await pg.wait_for_timeout(500);print('5 とびら',await C(pg,"[!!W.dlg,document.getElementById('wText').textContent.replace(/\\n/g,' ')]"));await pg.screenshot(path='t_gate.png')
        await pg.keyboard.press('Enter');ok=await until(pg,"W.id==='h1'&&!W.busy");print('  → ',await C(pg,"[W.id,W.p.x,W.p.y,wPlace(),W.mons.length]"));await pg.wait_for_timeout(600);await pg.screenshot(path='t_h1.png')
        # 6. モンスターに ふれて 3問バトル ×3（10問で 1セット）
        st0=await C(pg,"JSON.stringify([S.course.h1,S.days[today()]||0,S.log.length,Object.values(S.caught).reduce((a,b)=>a+b,0)])");print('6 前',st0)
        for n in range(3):
            if n==1: await C(pg,"window.__wrong=2")
            else: await C(pg,"window.__wrong=0")
            await until(pg,"W.mons.length>0&&!W.busy",8000)
            await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()")
            ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000)
            if n==0: await pg.wait_for_timeout(1500);await pg.screenshot(path='t_battle.png')
            ok2=await battle_through(pg);await pg.wait_for_timeout(500)
            print('  バトル',n+1,ok,ok2,await C(pg,"JSON.stringify([S.course.h1.since,S.course.h1.wins,S.days[today()]||0,S.log.length,(W.q.h1||{qs:[]}).qs.length,[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)])"))
            if n==0: await pg.screenshot(path='t_after.png')
            await pg.wait_for_timeout(2800)
        print('  後',await C(pg,"JSON.stringify([S.course.h1,S.days[today()]||0,S.log.length,Object.values(S.caught).reduce((a,b)=>a+b,0),S.day.best])"))
        # 7. ジム
        await C(pg,"window.__wrong=0;S.course.h1.since=NEED;wLoad('h1',25,5,3);wHud()");await pg.wait_for_timeout(300);await pg.screenshot(path='t_gym0.png');await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(160);await pg.keyboard.up('ArrowUp');await pg.wait_for_timeout(600)
        print('7 ジム',await C(pg,"[!!W.dlg,document.getElementById('wName').textContent]"));await pg.keyboard.press('Enter')
        ok=await until(pg,"document.getElementById('s-battle').classList.contains('on')",15000);await pg.wait_for_timeout(2500);await pg.screenshot(path='t_gym1.png');ok2=await battle_through(pg);await pg.wait_for_timeout(500)
        print('  ジム戦',ok,ok2,await C(pg,"JSON.stringify([S.course.h1,document.getElementById('s-result').classList.contains('on')])"));await pg.screenshot(path='t_gymres.png')
        await pg.click('#rBack');await pg.wait_for_timeout(600);print('  けっか → 世界',await C(pg,"[document.getElementById('s-world').classList.contains('on'),W.id,W.p.x,W.p.y]"))
        # 8. メニュー・へやへ
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.screenshot(path='t_menu.png');print('8 メニュー',await C(pg,"W.menuOn"))
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(400);print('  ずかん',await C(pg,"document.getElementById('s-zukan').classList.contains('on')"));await C(pg,"goHome()");await pg.wait_for_timeout(400)
        await C(pg,"wMenu(true);wMenuGo(9)");await pg.wait_for_timeout(500);print('  へやへ',await C(pg,"[document.getElementById('s-home').classList.contains('on'),W.on,JSON.stringify(S.w)]"))
        print('errors',errs);await b.close()
if __name__=='__main__': asyncio.run(main())
