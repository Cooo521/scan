import sys;sys.path.insert(0,'/home/claude/dt');sys.path.insert(0,'/home/claude/gt')
import td1
from td1 import *
async def drive(pg,js,ex_at=None,cancel_first=False,shots=None):
    """ex_at: 何問目の×で 除外を おすか"""
    await pg.evaluate(js+";0");miss=0;done=set()
    for i in range(9000):
        if await C(pg,"$('s-result').classList.contains('on')"): return
        labels=await C(pg,"[...document.querySelectorAll('#btns button')].map(b=>b.textContent)")
        if 'この問題を除外' in labels or 'つぎへ' in labels:
            key=await C(pg,"$('msg').textContent")
            if key not in done:
                done.add(key);miss+=1
                if shots and 'miss' in shots and miss==1: await pg.screenshot(path=shots['miss'])
            if ex_at and 'この問題を除外' in labels:
                await pg.locator('#btns button:has-text("この問題を除外")').first.click();await pg.wait_for_timeout(150)
                if shots and 'conf' in shots: await pg.screenshot(path=shots['conf'])
                if cancel_first:
                    cancel_first=False;await pg.locator('#btns button:has-text("やめる")').first.click();await pg.wait_for_timeout(150);continue
                await pg.locator('#btns button:has-text("除外する")').first.click();ex_at=None;await pg.wait_for_timeout(100);continue
            x=pg.locator('#btns button:has-text("つぎへ")')
            if await x.count():
                try: await x.first.click(timeout=200)
                except Exception: pass
        await pg.wait_for_timeout(40)
    raise Exception('timeout')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        st=copy.deepcopy(REC);st['gymIntro']=1;pg,errs=await mk(b,st,412,780)
        print('はじめ QS',await C(pg,"[QS.length,QSALL.length,Object.keys(S.ex).length]"))
        # A. ぼうけん：2問目の×で 除外（1回 やめる→もういちど おして 除外）
        await C(pg,"window.__wrong=2;window.__bad={};window.__k=0")
        rec0=await C(pg,"Object.keys(S.rec).length");log0=await C(pg,"S.log.length")
        await drive(pg,"(async()=>{const sg=stage('h2');window.__res=await battle('h2',sg,{power:false,flute:false});showResult([Object.assign(window.__res,{no:1})]);})()",ex_at=2,cancel_first=True,shots={'miss':'e_miss.png','conf':'e_conf.png'})
        r=await C(pg,"(()=>{const r=window.__res,ex=r.rows.filter(w=>w.ex);return {rows:r.rows.length,ok:r.rows.filter(w=>w.ok).length,ex:ex.map(w=>w.q.id+':'+w.q.q.slice(0,16)),retryN:r.retryN,exIds:Object.keys(S.ex),inQS:ex.map(w=>QS.some(q=>q.id===w.q.id)),rec:ex.map(w=>!!S.rec[w.q.id]&&S.rec[w.q.id].lastOk),log:S.log.length,QS:QS.length,QSALL:QSALL.length}})()")
        print('A ぼうけん',json.dumps(r,ensure_ascii=False),'log+',r['log']-log0)
        assert len(r['ex'])==1 and r['inQS']==[False] and r['log']-log0==9 and r['retryN']==r['rows']-r['ok']-1
        await pg.wait_for_timeout(200);await pg.screenshot(path='e_res.png',full_page=True)
        # B. 結果の表から 除外（○だった問題）
        nb=await C(pg,"document.querySelectorAll('#rTable .exb').length");await pg.locator('#rTable .exb').first.click();await pg.wait_for_timeout(200)
        print('B 表のボタン数',nb,'→ 除外中',await C(pg,"Object.keys(S.ex).length"),'表示',await C(pg,"document.querySelectorAll('#rTable .exb').length"),'QS',await C(pg,"QS.length"))
        assert await C(pg,"Object.keys(S.ex).length")==2
        # C. 塾の問題には ボタンが 出ない
        print('C 塾の問題 canEx',await C(pg,"[QSALL.filter(isP).length,QSALL.filter(q=>isP(q)&&canEx(q)).length]"))
        tk=await C(pg,"(async()=>{const q=QSALL.find(isT);const p=missChoice(q,{heard:'あ',why:''},'てすと');await new Promise(r=>setTimeout(r,50));const l=[...document.querySelectorAll('#btns button')].map(b=>b.textContent);document.querySelector('#btns button:last-child').click();await p;return l})()");print('  塾問題の えらび',tk);assert 'この問題を除外' not in tk
        # D. 出題・道場・シート用の表から 消えているか／自動問題（何世紀）も いっしょに
        exid=await C(pg,"Object.keys(S.ex)[0]")
        r=await C(pg,"""(id=>{const o={};o.pick=0;for(let i=0;i<200;i++){CKEY.forEach((k,si)=>{if(pick2(S.mix,S.rec,null,k).qs.some(q=>S.ex[q.id]))o.pick++;});}
          o.dojo=DOJOS.some(d=>djQ(d.id).some(q=>S.ex[q.id]));o.table=tableRows().length;
          const par=QSALL.find(q=>!q.auto&&QSALL.some(x=>x.auto&&x.id.slice(0,-1)===q.id)&&!isP(q));const n0=QS.length;exAdd(par.id);o.親と自動=[par.id,n0-QS.length,QSALL.filter(x=>x.auto&&x.id.slice(0,-1)===par.id).length];exDel(par.id);o.もどすと=QS.length===n0;return o;})('%s')"""%exid)
        print('D',json.dumps(r,ensure_ascii=False));assert r['pick']==0 and not r['dojo'] and r['もどすと']
        # E. 道場：1問目の×で 除外 → 9問で ほしを 判定
        await C(pg,"window.__wrong=1;window.__bad={};window.__k=0")
        await drive(pg,"djRun('e_edo','keiko')",ex_at=1)
        print('E 道場',await pg.inner_text('#rTitle'),'| 除外中',await C(pg,"Object.keys(S.ex).length"),await C(pg,"JSON.stringify(S.dojo.e_edo)"))
        assert await C(pg,"Object.keys(S.ex).length")==3
        # F. せってい：一覧と もどす
        await C(pg,"show('set');drawSet()");await pg.wait_for_timeout(150);print('F せってい',await pg.inner_text('#exNote'));await C(pg,"exList()");await pg.wait_for_timeout(200);await pg.screenshot(path='e_list.png')
        await pg.locator('#shIn .exb').first.click();await pg.wait_for_timeout(200);print('  もどす → 除外中',await C(pg,"Object.keys(S.ex).length"),'QS',await C(pg,"[QS.length,QSALL.length]"))
        assert await C(pg,"Object.keys(S.ex).length")==2
        # G. 読みなおしても のこる
        await C(pg,"$('sheet').classList.remove('on')");await pg.reload();await pg.wait_for_timeout(700);await pg.evaluate("(rows)=>{useRows(rows);goHome();}",ROWS)
        print('G 読みなおし後',await C(pg,"[Object.keys(S.ex).length,QSALL.length-QS.length]"))
        assert await C(pg,"Object.keys(S.ex).length")==2 and await C(pg,"QSALL.length-QS.length")>=2
        print('errors',errs);assert not errs
        await b.close()
if __name__=="__main__": asyncio.run(main())
