from g1 import *
import copy
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        # 1) まける：リーダーに まけても 進まない
        st=copy.deepcopy(REC);st['gymIntro']=1
        pg,errs=await page(b,st);await pg.evaluate("window.__wrong=1");await pg.evaluate("go();0")
        # 1セットだけ：×のあと「つぎへ」、やりなおしは 正解
        for i in range(9000):
            if await pg.evaluate("S.log.length")>=len(REC['log'])+10 and await pg.evaluate("(document.getElementById('msg')||{}).textContent.includes('ユキノ\\n「まだ')"): 
                await pg.wait_for_timeout(100);await pg.screenshot(path='s_lose.png');break
            x=pg.locator('#btns button:has-text("つぎへ")')
            if await x.count():
                try: await x.first.click(timeout=200)
                except Exception: pass
            await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(1500)
        print('まけ',await pg.evaluate("JSON.stringify([S.course.g.gym,S.course.g.since,S.course.g.rot,badgeGot()])"),'msg',(await pg.evaluate("$('msg').textContent")).replace('\n','/'),errs)
        await pg.close()
        # 2) やせい：ジム1つクリア後（since=0）→ ふつうのたたかい、5回で つぎのジム
        st=copy.deepcopy(REC);st['gymIntro']=1
        for k in st['course']: st['course'][k].update(gym=1,since=4,rot=0)
        pg,errs=await page(b,st);await pg.evaluate("go();0");ok=await play(pg)
        print('やせい1しゅう',ok,await pg.evaluate("JSON.stringify(CKEY.map(k=>[k,S.course[k].gym,S.course[k].since,S.course[k].rot]))"));print('  title',await pg.inner_text('#rTitle'),'|',(await pg.inner_text('#rRw')).replace('\n',' / ')[:260])
        await pg.evaluate("goHome()");await pg.wait_for_timeout(300);print('  home line',(await pg.evaluate("talkL.join(' | ').replace(/\\n/g,'/')"))[:200]);await pg.close()
        # 3) バッジ9こ → 10こめ → リーグが ひらく → チャンピオン → エンディング
        st=copy.deepcopy(REC);st['gymIntro']=1
        for k in st['course']: st['course'][k].update(gym=2,since=0,rot=0)
        st['course']['p'].update(gym=1,since=5);st['days']={}
        pg,errs=await page(b,st)
        await pg.evaluate("S.days[today()]=4;save();goHome()");await pg.wait_for_timeout(300);await pg.evaluate("go();0");ok=await play(pg)
        print('10こめ',ok,await pg.evaluate("badgeGot()"),(await pg.inner_text('#rRw')).replace('\n',' / ')[:200])
        await pg.evaluate("goHome()");await pg.wait_for_timeout(300);await pg.evaluate("openMap()");await pg.wait_for_timeout(300);await pg.screenshot(path='s_league_open.png')
        n0=await pg.evaluate("S.days[today()]");await pg.evaluate("window.__fast=1");await pg.locator('button:has-text("チャンピオンリーグに いどむ")').click();await pg.wait_for_timeout(1500);await pg.screenshot(path='s_league_travel.png');await pg.evaluate("window.__fast=0.12")
        ok=await play(pg,{'レキ\n「よく':'s_ch1.png','くりだした':'s_ch2.png','レキ\n「みごと':'s_ch3.png'})
        print('チャンピオン戦',ok,await pg.evaluate("JSON.stringify([S.champ,S.champD,S.days[today()]===%d])"%n0),'title',await pg.inner_text('#rTitle'))
        print('  sets',await pg.evaluate("JSON.stringify(S.log.slice(-10).map(l=>QS.find(q=>q.id===l.q).set))"))
        await pg.wait_for_timeout(400);await pg.screenshot(path='s_ending.png');print('  ending sheet',await pg.evaluate("$('sheet').classList.contains('on')&&$('shIn').textContent.includes('でんどう入り')"))
        await pg.evaluate("$('sheet').classList.remove('on');goHome();openBadges()");await pg.wait_for_timeout(300);await pg.screenshot(path='s_badge10.png')
        # クリア後の 1しゅう（さいせんが まれに出る）
        await pg.evaluate("$('sheet').classList.remove('on');S.days={};save();goHome()");await pg.wait_for_timeout(300);await pg.evaluate("go();0");ok=await play(pg)
        print('クリア後 1しゅう',ok,await pg.inner_text('#rTitle'),errs);assert not errs
        await pg.close()
        # 4) はじめての人
        pg,errs=await page(b,None);await pg.wait_for_timeout(600)
        print('new: intro',await pg.evaluate("$('sheet').classList.contains('on')"));await pg.locator('button:has-text("ジムマップを 見る")').click();await pg.wait_for_timeout(200);await pg.evaluate("$('sheet').classList.remove('on')")
        await pg.evaluate("go();0");ok=await play(pg);print('new 1しゅう',ok,await pg.evaluate("JSON.stringify(CKEY.map(k=>[S.course[k].gym,S.course[k].since,S.course[k].rot]))"),await pg.inner_text('#rTitle'),errs);assert not errs
        await b.close()
asyncio.run(main())
