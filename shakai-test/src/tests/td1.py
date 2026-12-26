import sys;sys.path.insert(0,'/home/claude/gt')
from g1 import *
import copy
ROWS=[r+['']*(8-len(r)) for r in json.load(open('/home/claude/dj/sheet.json'))['values'][1:] if r and r[0] and len(r)>5]
C=lambda pg,e:pg.evaluate(e)
async def mk(b,st,w=412,h=880):
    pg=await (await b.new_context(viewport={'width':w,'height':h})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('shakai_test_v1',%s)}}catch(e){}"%json.dumps(json.dumps(st)))
    await pg.add_init_script(open('/home/claude/rika/fake.js').read()+";window.__fast=0.12;")
    await pg.goto('file:///tmp/gym_fast.html');await pg.wait_for_timeout(700)
    await pg.evaluate("(rows)=>{window.__wrong=0;window.__delay=120;useRows(rows);goHome();}",ROWS)
    return pg,errs
async def run(pg,js,shots=None):
    await pg.evaluate(js+";0");seen=set()
    for i in range(9000):
        if await C(pg,"document.getElementById('s-result').classList.contains('on')"): return True
        msg=await C(pg,"(document.getElementById('msg')||{}).textContent||''")
        if shots:
            for key,fn in list(shots.items()):
                if key in msg and key not in seen: seen.add(key);await pg.wait_for_timeout(150);await pg.screenshot(path=fn)
            if 'q' in shots and 'q' not in seen and await C(pg,"getComputedStyle(document.getElementById('qbox')).display!=='none'"): seen.add('q');await pg.screenshot(path=shots['q'])
        x=pg.locator('#btns button:has-text("つぎへ")')
        if await x.count():
            try: await x.first.click(timeout=200)
            except Exception: pass
        await pg.wait_for_timeout(40)
    raise Exception('timeout')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        st=copy.deepcopy(REC);st['gymIntro']=1
        pg,errs=await mk(b,st)
        # 1. 分け方の そろい
        r=await C(pg,"""(()=>{const C=djMap(),o={qs:QS.length,dojo:DOJOS.length,noArt:DOJOS.filter(d=>!ART['dj_'+d.id]).map(d=>d.id)};
          o.cnt=DOJOS.map(d=>d.nm+':'+djQ(d.id).length).join(' ');o.min=Math.min(...DOJOS.map(d=>djQ(d.id).length));
          const one=QS.filter(q=>q.set==='g'||q.set==='p'),h=QS.filter(q=>q.set[0]==='h');
          o.gpNot1=one.filter(q=>(C.of[q.id]||[]).length!==1).length;o.hNoTheme=h.filter(q=>!(C.of[q.id]||[]).some(d=>d[0]==='t')).length;o.hNoEra=h.filter(q=>!(C.of[q.id]||[]).some(d=>d[0]==='e')).length;o.h=h.length;
          o.wrongSet=QS.filter(q=>(C.of[q.id]||[]).some(d=>({g:'g',e:'h',t:'h',p:'p'})[d[0]]!==q.set[0])).length;
          o.letters0=djScan();o.tk=DOJOS.filter(d=>djR(d.id).tk>0).length;return o;})()""")
        print(json.dumps(r,ensure_ascii=False))
        await pg.screenshot(path='h412.png')
        print('へやのボタン',await pg.inner_text('#hDojo'))
        # 2. 道場の画面
        for t in ['g','he','ht','p','sc']:
            await C(pg,"openDojo('%s')"%t);await pg.wait_for_timeout(200);await pg.screenshot(path='tab_%s.png'%t,full_page=False)
        await C(pg,"openDojo('he');djOpen('e_kamakura')");await pg.wait_for_timeout(200);await pg.screenshot(path='open.png');print('シート:',(await pg.inner_text('#shIn')).replace('\n',' / ')[:260])
        # 3. けいこ：ぜんぶ 正解（速い）→ ★3
        exp0=await C(pg,"S.exp");log0=await C(pg,"S.log.length")
        await run(pg,"djRun('e_kamakura','keiko')",{'けいこ はじめ':'r_intro.png','師範の':'r_hi.png','q':'r_q.png','一本':'r_ok.png','ほしを とった':'r_star.png'})
        await pg.wait_for_timeout(200);await pg.screenshot(path='r_res.png')
        print('けいこ1:',await pg.inner_text('#rTitle'),'|',(await pg.inner_text('#rRw')).replace('\n',' / '),'|',await C(pg,"JSON.stringify(S.dojo.e_kamakura)"),'exp+',await C(pg,"S.exp")-exp0,'log+',await C(pg,"S.log.length")-log0,'もどるボタン',await pg.inner_text('#rBack'))
        assert await C(pg,"S.dojo.e_kamakura.s")==3
        await pg.click('#rBack');await pg.wait_for_timeout(200);print('もどった画面 道場?',await C(pg,"$('s-dojo').classList.contains('on')&&djTab"))
        # 4. ★をとった道場で、ぼうけん中に まちがえる → 挑戦状
        qid=await C(pg,"djQ('e_kamakura')[3].id");await C(pg,"djMiss(QS.find(q=>q.id==='%s'))"%qid)
        print('ぼうけんの×で 挑戦状:',await C(pg,"JSON.stringify([S.dojo.e_kamakura.ch,S.dojo.e_kamakura.cw,djLetters()])"),'ほかの道場(★0)には 出ない:',await C(pg,"DOJOS.filter(d=>djR(d.id).ch).map(d=>d.id).join()"))
        await C(pg,"goHome()");await pg.wait_for_timeout(200);await pg.screenshot(path='h_letter.png');print('へやのボタン',(await pg.inner_text('#hDojo')).replace('\n',' '),'| せりふ',await C(pg,"homeLines(homeState()).filter(x=>x.includes('挑戦状')).join('|')"))
        await C(pg,"openDojo('he');djOpen('e_kamakura')");await pg.wait_for_timeout(200);await pg.screenshot(path='open_letter.png')
        # 5. 挑戦状：まける（5問×）→ ちょうせん中、★は のこる
        await C(pg,"window.__wrong=2;window.__bad={};window.__k=0");await run(pg,"djRun('e_kamakura','letter')",{'挑戦状の しょうぶ':'l_intro.png','やりなおしタイム':'l_retry.png'})
        print('挑戦状 まけ:',await pg.inner_text('#rTitle'),'|',(await pg.inner_text('#rRw')).replace('\n',' / '),'|',await C(pg,"JSON.stringify(S.dojo.e_kamakura)"));await pg.screenshot(path='l_lose.png')
        assert await C(pg,"S.dojo.e_kamakura.s===3&&S.dojo.e_kamakura.ch===1&&S.dojo.e_kamakura.lost===1")
        # 6. 挑戦状：かつ（2問×=8問）→ ぼうえい成功
        await C(pg,"window.__wrong=5;window.__bad={};window.__k=0");await run(pg,"djRun('e_kamakura','letter')")
        print('挑戦状 かち:',await pg.inner_text('#rTitle'),'|',(await pg.inner_text('#rRw')).replace('\n',' / '),'|',await C(pg,"JSON.stringify(S.dojo.e_kamakura)"))
        assert await C(pg,"S.dojo.e_kamakura.ch===0&&S.dojo.e_kamakura.df===1&&!S.dojo.e_kamakura.lost")
        # 7. けいこで ★1（7〜8問）→ つぎに 落第（<7）すると 挑戦状
        await C(pg,"window.__wrong=4;window.__bad={};window.__k=0");await run(pg,"djRun('p_kokkai','keiko')");print('★1/2:',await pg.inner_text('#rTitle'),await C(pg,"JSON.stringify(S.dojo.p_kokkai)"))
        await C(pg,"window.__wrong=2;window.__bad={};window.__k=0");await run(pg,"djRun('p_kokkai','keiko')");print('落第:',await pg.inner_text('#rTitle'),'|',(await pg.inner_text('#rRw')).replace('\n',' / '),await C(pg,"JSON.stringify(S.dojo.p_kokkai)"))
        assert await C(pg,"S.dojo.p_kokkai.ch===1&&S.dojo.p_kokkai.s>=1")
        # 8. ★0の道場で 落第 → 挑戦状なし
        await run(pg,"window.__bad={};window.__k=0;djRun('g_kawa','keiko')",{'q':'r_map.png'});print('★0で落第:',await pg.inner_text('#rTitle'),await C(pg,"JSON.stringify(S.dojo.g_kawa)"));assert not await C(pg,"S.dojo.g_kawa.ch")
        # 9. にがて10問
        await C(pg,"window.__wrong=0;window.__bad={}");pk=await C(pg,"djPick('he','weak').map(q=>(S.rec[q.id]&&S.rec[q.id].lastOk===false)?'×':S.rec[q.id]?'済':'新').join('')");print('にがて10問の中身',pk)
        await run(pg,"djRun('he','weak')");print('にがて:',await pg.inner_text('#rTitle'),'|',await pg.inner_text('#rBack'))
        # 10. 10日たつ・新しい問題
        await C(pg,"S.dojo.e_kamakura.cd=dayNum()-10;djScan()");print('10日:',await C(pg,"JSON.stringify([S.dojo.e_kamakura.ch,S.dojo.e_kamakura.cw])"))
        await C(pg,"S.dojo.e_kamakura.ch=0;S.dojo.e_kamakura.cd=dayNum();S.dojo.e_kamakura.tk-=1;djScan()");print('新しい問題:',await C(pg,"JSON.stringify([S.dojo.e_kamakura.ch,S.dojo.e_kamakura.cw])"))
        pk=await C(pg,"djPick('e_kamakura','letter').map(q=>(S.rec[q.id]&&S.rec[q.id].lastOk===false)?'×':S.rec[q.id]?'済':isP(q)?'新塾':'新').join(' ')");print('挑戦状の中身',pk)
        # 11. 免許皆伝（公民6道場を ★3に）
        await C(pg,"DOJOS.filter(d=>d.g==='p'&&d.id!=='p_zei').forEach(d=>{const r=djR(d.id);r.s=3;r.ch=0;r.cd=dayNum();});window.__wrong=0;window.__bad={}")
        await run(pg,"djRun('p_zei','keiko')",{'免許皆伝':'cert_msg.png'});print('免許皆伝:',(await pg.inner_text('#rRw')).replace('\n',' / '),await C(pg,"JSON.stringify([S.djCert,djCertOf('p')])"))
        await pg.click('#rBack');await pg.wait_for_timeout(200);await pg.screenshot(path='tab_p_gold.png');await C(pg,"djCert('p')");await pg.wait_for_timeout(200);await pg.screenshot(path='cert.png')
        await C(pg,"$('sheet').classList.remove('on');djR('p_kokkai').ch=1;drawDojo()");print('挑戦状があると:',await C(pg,"djCertOf('p')"))
        await C(pg,"openDojo('sc')");await pg.wait_for_timeout(200);await pg.screenshot(path='score.png',full_page=True)
        # 12. 保存して 読みなおしても のこる／記録の送り先
        print('pending log kinds',await C(pg,"JSON.stringify([...new Set(pendingLog().map(l=>l.kind))])"))
        print('errors',errs);assert not errs
        # 小さい画面
        pg2,e2=await mk(b,st,360,640);await pg2.screenshot(path='h360.png');await pg2.evaluate("openDojo('he')");await pg2.wait_for_timeout(200);await pg2.screenshot(path='tab360.png');print('errors360',e2)
        await b.close()
if __name__=="__main__": asyncio.run(main())
