import asyncio,json,re
from playwright.async_api import async_playwright
GAS='https://script.google.com/macros/s/T/exec';O='http://localhost:8940'
IPAD='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'
FAKE=r"""
window.__slow=[];window.__deny='';window.__n=0;window.__lastq=null;
window.SpeechRecognition=window.webkitSpeechRecognition=class{
 start(){const me=this;me._on=true;me._res=[];
  if(window.__deny){setTimeout(()=>{if(!me._on)return;me.onerror&&me.onerror({error:window.__deny,message:'test reason'});me._on=false;me.onend&&me.onend();},60);return;}
  setTimeout(()=>me._on&&me.onstart&&me.onstart(),60);
  if(window.__testmic){setTimeout(()=>{me._on&&me.onresult&&me.onresult({results:[Object.assign([{transcript:'テスト'}],{isFinal:true})]});},300);return;}
  me._iv=setInterval(()=>{const b=document.getElementById('qbox');if(!me._on||!b||getComputedStyle(b).display==='none'||!window.__q)return;const s=document.getElementById('sec').textContent;if(!s)return;
   const q=window.__q,key=q.id+document.getElementById('qno').textContent;if(window.__lastq!==key){window.__lastq=key;window.__cur=window.__slow.length?window.__slow.shift():200;window.__t=performance.now();}
   if(window.__done===key||performance.now()-window.__t<window.__cur)return;window.__done=key;me._res.push(Object.assign([{transcript:q.a.replace(/（.*?）/g,'')}],{isFinal:true}));me.onresult&&me.onresult({results:me._res});},25);}
 _end(){clearInterval(this._iv);if(!this._on)return;this._on=false;setTimeout(()=>this.onend&&this.onend(),30);} stop(){this._end();} abort(){this._end();}};
window.__fast=.05;
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for game,path,start in(('社会','/shakai-test/',"(()=>{const k=seq()[0];battle(k,stage(k),{power:false,flute:false}).then(r=>{window.__r=r;showResult([r]);});})()"),('理科','/rika-quest/',"battle(SKEY[0],areaNow(SKEY[0])).then(()=>{window.__r=1;})")):
          for dev in('PC','iPad'):
            sv={'log':[],'posts':0,'data':None};errs=[];dl=[]
            c=await b.new_context(user_agent=IPAD,has_touch=True,viewport={'width':820,'height':1180}) if dev=='iPad' else await b.new_context(viewport={'width':1280,'height':720})
            async def h(route):
                r=route.request
                if r.method=='POST':
                    d=json.loads(r.post_data);sv['log']+=d['log'];sv['posts']+=1;sv['data']=d['data'];out={'ok':True}
                else: out={'ok':True,'rows':[]} if 'a=words' in r.url else {'ok':True,'rec':sv['data']}
                await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(out))
            await c.route('https://script.google.com/**',h);await c.route('https://fonts.g**',lambda r:r.abort())
            async def page_(route):
                r=await route.fetch();t=await r.text();t=t.replace('const sleep=ms=>new Promise(r=>setTimeout(r,ms));','const sleep=ms=>new Promise(r=>setTimeout(r,ms*(window.__fast||1)));');await route.fulfill(response=r,body=t)
            await c.route(O+path,page_)
            await c.add_init_script("try{localStorage.setItem('shakai-gas','%s')}catch(e){}"%GAS);await c.add_init_script(FAKE+("Object.defineProperty(Navigator.prototype,'maxTouchPoints',{get:()=>5});" if dev=='iPad' else ''))
            pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            async def ond(d): dl.append(d.message);await d.accept()
            pg.on('dialog',lambda d:asyncio.ensure_future(ond(d)))
            async def run(manual=False,shot=None):
                await pg.evaluate("window.__r=null;"+start+";0")
                for i in range(700):
                    if await pg.evaluate("!!window.__r"): return True
                    for t in (['こたえを見る','あってた','つぎへ','つづける','つぎの','まちがえた'] if manual else ['つぎへ','つづける','つぎの','まちがえた']):
                        x=pg.locator(f'#btns button:has-text("{t}")')
                        if await x.count():
                            if shot and t=='こたえを見る': await pg.screenshot(path=shot);shot=None
                            try: await x.first.click(timeout=150)
                            except Exception: pass
                    await pg.wait_for_timeout(40)
                return False
            await pg.goto(O+path);await pg.wait_for_timeout(1000)
            lim=await pg.evaluate("LIMIT");await pg.evaluate("S.gymIntro=1;document.querySelectorAll('.on').forEach(e=>{if(/gym|modal|pop|sheet/i.test(e.id))e.classList.remove('on');});0")
            # A: 1問目は 6.2秒で 答える、2問目は 答えない、のこりは すぐ
            await pg.evaluate("window.__slow=[6200,60000]");ok=await run();await pg.wait_for_timeout(500)
            if not sv['log']:
                await pg.screenshot(path='/tmp/dbg.png');print('DBG',errs,dl,sv['posts'],await pg.evaluate("[!!window.__r,window.__lastq,document.getElementById('sec')&&document.getElementById('sec').textContent,document.getElementById('msg')&&document.getElementById('msg').textContent,pendingLog().length,G.status,G.url]"));return
            L=[x for x in sv['log'] if x['kind']!='やりなおし']
            print(f"[{game} {dev}] 秒数={lim} 終わった={ok} 問数={len(L)} 1問目(6.2秒)={L[0]['res']} {L[0]['sec']} ／2問目(無言)={L[1]['res']} ／○={sum(x['res'].startswith('○') for x in L)} 送信ずみ残り={await pg.evaluate('pendingLog().length')} 重複={len(sv['log'])-len({(x['t'],x['q']) for x in sv['log']})}")
            # B: マイクを 断られる
            n0=len(sv['log']);dl.clear();await pg.evaluate("window.__deny='service-not-allowed'");ok=await run(True,f'/tmp/deny_{"s" if game=="社会" else "r"}_{dev}.png');await pg.wait_for_timeout(500)
            L=[x for x in sv['log'][n0:] if x['kind']!='やりなおし']
            print('   断られた: 終わった=%s 問数=%d ×=%d 声を使わない=%s お知らせ=%d回「%s」'%(ok,len(L),sum(not x['res'].startswith('○') for x in L),await pg.evaluate('!!S.manual'),len(dl),(dl or [''])[0].replace('\n',' ')[:110]))
            # C: マイクのテスト（失敗→成功）→ 声に もどる
            await pg.evaluate("settings?settings():0" if game=='理科' else "0")
            await pg.evaluate("micTest()");await pg.wait_for_timeout(300);e1=await pg.evaluate("document.getElementById('micOut').textContent")
            await pg.evaluate("window.__deny='';window.__testmic=1;micTest()");await pg.wait_for_timeout(700);off=await pg.evaluate("[MICOFF,noMic()]");await pg.evaluate("window.__testmic=0")
            n0=len(sv['log']);dl.clear();ok=await run();await pg.wait_for_timeout(400);L=[x for x in sv['log'][n0:] if x['kind']!='やりなおし']
            print('   テスト: 失敗の表示「%s」→成功後 %s → 次のセット 声で ○=%d/%d お知らせ=%d'%(e1[:95],off,sum(x['res']=='○' for x in L),len(L),len(dl)),'エラー:',errs[:2],'重複',len(sv['log'])-len({(x['t'],x['q']) for x in sv['log']}))
            await c.close()
        await b.close()
asyncio.run(main())
