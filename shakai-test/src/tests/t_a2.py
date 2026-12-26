from g1 import *
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,REC)
        print('引きつぎ',await pg.evaluate("JSON.stringify(CKEY.map(k=>[k,S.course[k].gym,S.course[k].since,S.course[k].nushi]))"),'バッジ',await pg.evaluate("badgeGot()+'/'+badgeAll()"))
        print('きりふだ',await pg.evaluate("[...ACES].map(monName).join('、')"))
        print('レア',await pg.evaluate("ALLMON.filter(m=>kindOf(m)==='r').length"),'ふつう',await pg.evaluate("ALLMON.filter(m=>kindOf(m)==='c').length"),'b',await pg.evaluate("ALLMON.filter(m=>kindOf(m)==='b').length"),'全',await pg.evaluate("ALLMON.length"))
        await pg.wait_for_timeout(700);await pg.screenshot(path='s_intro.png')
        print('intro sheet',await pg.evaluate("document.getElementById('sheet').classList.contains('on')"))
        await pg.locator('button:has-text("ジムマップを 見る")').click();await pg.wait_for_timeout(400);await pg.screenshot(path='s_mapsheet.png')
        await pg.evaluate("gymInfo('h1',1)");await pg.wait_for_timeout(100);await pg.evaluate("document.getElementById('shIn').scrollTop=9999");await pg.screenshot(path='s_mapsheet2.png')
        await pg.evaluate("$('sheet').classList.remove('on');openBadges()");await pg.wait_for_timeout(200);await pg.screenshot(path='s_badge0.png')
        await pg.evaluate("$('sheet').classList.remove('on');goHome()");await pg.wait_for_timeout(300);await pg.screenshot(path='s_home.png')
        # 1しゅう：5つの道とも リーダー戦
        await pg.evaluate("window.__fast=1");await pg.evaluate("go();0");await pg.wait_for_timeout(900);await pg.screenshot(path='s_travel.png');await pg.evaluate("window.__fast=0.12")
        ok=await play(pg,{'しょうぶを しかけてきた':'s_ld1.png','ユキノ「北':'s_ld2.png','くりだした':'s_ld3.png','ユキノ「すごい':'s_ld4.png','バッジを 手に入れた':'s_ld5.png','ギチョウ「せいしゅく':'s_ld6.png'})
        print('1しゅう おわり',ok,await pg.evaluate("JSON.stringify(CKEY.map(k=>[k,S.course[k].gym,S.course[k].since]))"),'バッジ',await pg.evaluate("badgeGot()"),'pos',await pg.evaluate("S.pos"))
        print('title',await pg.inner_text('#rTitle'));print('rw',(await pg.inner_text('#rRw')).replace('\n',' / ')[:400])
        print('きりふだ ずかん',await pg.evaluate("[...ACES].filter(m=>S.caught[m]).map(monName).join('、')"))
        await pg.screenshot(path='s_res.png',full_page=True)
        await pg.evaluate("goHome()");await pg.wait_for_timeout(300);await pg.evaluate("openMap()");await pg.wait_for_timeout(300);await pg.screenshot(path='s_map_after.png')
        print('errors',errs);assert not errs
        await b.close()
asyncio.run(main())
