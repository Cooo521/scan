import asyncio,json
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C,battle_through
VAL="""()=>{const out=[];for(const id of Object.keys(WMAPS)){let m;try{m=wBuild(id);}catch(e){out.push('NG '+id+': '+e.message);continue;}
  const d=m.def,st=id==='ajito'?[7,10]:d.cave?[8,11]:d.inside?[5,5]:/^t[ghp]/.test(id)&&id!=='town'?[1,6]:id==='town'?[5,11]:id==='g1'?[1,8]:id==='h3'?[2,9]:id==='p1'?[4,8]:id==='h3b'?[1,9]:/b$|g2/.test(id)?[1,8]:[2,8];const seen=new Set([st+'']),q=[st];
  const free=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&wWalkT(m.base[y][x])&&!m.block[y][x];if(!free(st[0],st[1]))out.push('NG '+id+': 出発点が 歩けない');
  while(q.length){const[x,y]=q.shift();for(const[dx,dy]of W_D){const k=(x+dx)+','+(y+dy);if(!seen.has(k)&&free(x+dx,y+dy)){seen.add(k);q.push([x+dx,y+dy]);}}}
  const near=(x,y)=>[[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>seen.has((x+a)+','+(y+b)));
  for(const k in m.door){const[x,y]=k.split(',').map(Number);if(m.door[k].any?!near(x,y):!seen.has(x+','+(y+1)))out.push('NG '+id+': 入口 '+k+' の前に 行けない');}
  const np=typeof d.npcs==='function'?[]:d.npcs||[];
  for(const n of np){if(!free(n[0],n[1]))out.push('NG '+id+': 人 '+n[5]+' が 歩けない所');else if(!d.inside&&!seen.has(n[0]+','+n[1]))out.push('NG '+id+': 人 '+n[5]+' に 行けない');if(!W_LOOK[n[2]])out.push('NG '+id+': 見た目 '+n[2]+' が ない');}
  for(const s of d.signs||[]){if(!near(s[0],s[1]))out.push('NG '+id+': かんばん '+s[0]+','+s[1]);if(!wWalkT(d.rows[s[1]][s[0]]))out.push('NG '+id+': かんばんの下 '+s[0]+','+s[1]);}
  for(const v of d.deco||[]){if(!W_OBJ[v[2]])out.push('NG '+id+': かざり '+v[2]);if(!wWalkT(d.rows[v[1]][v[0]]))out.push('NG '+id+': かざりの下 '+v[0]+','+v[1]);}
  for(const o of m.objs){if(!W_OBJ[o.t])out.push('NG '+id+': 絵が ない '+o.t);}
  for(const k in m.warp){if(!seen.has(k))out.push('NG '+id+': 出口 '+k+' に 行けない');const v=m.warp[k],t=wBuild(v.to);if(!(wWalkT(t.base[v.y][v.x])&&!t.block[v.y][v.x]))out.push('NG '+id+': 出口の 行き先 '+v.to);}
  if(d.inside&&![...seen].some(k=>{const[x,y]=k.split(',').map(Number);return m.base[y][x]==='m'||m.base[y][x]==='e';}))out.push('NG '+id+': 出口マットに 行けない');
  out.push(id+': '+m.w+'x'+m.h+' 歩ける '+seen.size+' 入口 '+Object.keys(m.door).length+' 出口 '+Object.keys(m.warp).length);}
  for(const t in W_HOUSE)for(const s in W_HOUSE[t])if(!W_LOOK[W_HOUSE[t][s][0]])out.push('NG 民家の 見た目 '+t+s);
  return out;}"""
async def walk(pg,keys):
    D={'ArrowDown':0,'ArrowLeft':1,'ArrowRight':2,'ArrowUp':3}
    for k in keys:
        await until(pg,"!W.p.mv&&!W.busy&&!W.dlg",4000);await C(pg,f"wStep({D[k]});0");await pg.wait_for_timeout(40);await until(pg,"!W.p.mv",4000);await pg.wait_for_timeout(60)
async def say_all(pg,n=12):
    out=[]
    for i in range(n):
        if not await C(pg,"!!W.dlg"): break
        await pg.wait_for_timeout(120);await pg.keyboard.press('Space');await pg.wait_for_timeout(60)
        t=await C(pg,"document.getElementById('wText').textContent")
        if t and (not out or out[-1]!=t): out.append(t)
        await pg.keyboard.press('Space');await pg.wait_for_timeout(120)
    return out
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.12)
        r=await pg.evaluate(VAL);print('\n'.join(x for x in r if x.startswith('NG') or x[:2] in('tg','th','tp','in','cv')))
        tr="Object.fromEntries(['g1','g2','h1','h1b','h2','h2b','h3','h3b','p1','p1b'].map(k=>[k,today()]))"
        await C(pg,f"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{{S.course[k].gym=1}});S.w={{intro:1,m:'tg',x:4,y:6,d:0,tr:{tr}}};wEnter()");await pg.wait_for_timeout(1500);await dlg_done(pg)
        print('0 お金',await C(pg,"S.yen"),await C(pg,"document.getElementById('wInfo').textContent"))
        await pg.screenshot(path='t_tg.png')
        # 1. やすみ処
        await C(pg,"S.hp={P:1};wHud()");await walk(pg,['ArrowUp','ArrowUp','ArrowUp']);print('1 やすみ処の前',await C(pg,"[W.id,W.p.x,W.p.y]"))
        await walk(pg,['ArrowUp']);await until(pg,"W.id==='in_rest'&&!W.busy",5000);await pg.wait_for_timeout(600);await pg.screenshot(path='t_rest.png');print('  中',await C(pg,"[W.id,W.p.x,W.p.y,JSON.stringify(S.w.back)]"))
        await walk(pg,['ArrowLeft','ArrowLeft','ArrowUp']);await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await say_all(pg,3);await pg.wait_for_timeout(900);t+=await say_all(pg);print('  回復',t,await C(pg,"[tHp('P'),tMax('P')]"))
        await walk(pg,['ArrowRight','ArrowRight','ArrowDown','ArrowDown']);await until(pg,"W.id==='tg'&&!W.busy",5000);print('  出る',await C(pg,"[W.id,W.p.x,W.p.y]"))
        # 2. おみせ
        await C(pg,"wLoad('tg',14,5,3);S.yen=400")
        print('2 おみせ前',await C(pg,"[W.id,W.p.x,W.p.y]"));await walk(pg,['ArrowUp','ArrowUp','ArrowUp']);await until(pg,"W.id==='in_shop'&&!W.busy",5000);await pg.wait_for_timeout(600)
        await walk(pg,['ArrowUp']);await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await say_all(pg,1);await pg.wait_for_timeout(300);await pg.screenshot(path='t_shop.png')
        print('  えらぶ',await C(pg,"[...document.querySelectorAll('.wopt')].map(b=>b.textContent)"))
        i0=await C(pg,"JSON.stringify(S.items)");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await say_all(pg,1);await pg.wait_for_timeout(200)
        await pg.keyboard.press('ArrowDown');await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await say_all(pg,1);await pg.wait_for_timeout(200)
        await pg.keyboard.press('ArrowUp');await pg.keyboard.press('Space');await pg.wait_for_timeout(300);await say_all(pg)
        print('  買った',i0,'→',await C(pg,"JSON.stringify(S.items)"),'のこり',await C(pg,"S.yen"),'たりない時',t)
        await walk(pg,['ArrowDown','ArrowDown']);await until(pg,"W.id==='tg'&&!W.busy",5000)
        # 3. 民家 c（おにぎり）
        await C(pg,"wLoad('tg',24,10,3)");await walk(pg,['ArrowUp']);await until(pg,"W.id==='in_house'&&!W.busy",5000);await pg.wait_for_timeout(600);await pg.screenshot(path='t_house.png')
        print('3 民家',await C(pg,"JSON.stringify([S.w.back,W.npcs.map(n=>n.name)])"))
        await C(pg,"(()=>{const n=W.npcs[0];n.walk=0;n.mv=null;n.x=n.fx=5;n.y=n.fy=4;})()");await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await say_all(pg);print('  話',t,await C(pg,"S.items.heal"))
        await pg.keyboard.press('Space');await pg.wait_for_timeout(300);t=await say_all(pg);print('  2回目',len(t),await C(pg,"S.items.heal"))
        await C(pg,"W.npcs[0].x=W.npcs[0].fx=8");await walk(pg,['ArrowDown']);await until(pg,"W.id==='tg'&&!W.busy",5000);print('  出る',await C(pg,"[W.id,W.p.x,W.p.y]"))
        # 4. 町から 道へ、道から 町へ
        await C(pg,"wLoad('tg',28,6,2)");await walk(pg,['ArrowRight']);await until(pg,"W.id==='g2'&&!W.busy",5000);print('4 東へ',await C(pg,"[W.id,W.p.x,W.p.y]"))
        await walk(pg,['ArrowLeft']);await until(pg,"W.id==='tg'&&!W.busy",5000);print('  もどる',await C(pg,"[W.id,W.p.x,W.p.y]"))
        await C(pg,"wLoad('tg',1,6,1)");await walk(pg,['ArrowLeft']);await until(pg,"W.id==='g1'&&!W.busy",5000);print('  西へ',await C(pg,"[W.id,W.p.x,W.p.y]"))
        await C(pg,"S.course.g.gym=0;wLoad('g1',28,8,2)");await walk(pg,['ArrowRight']);await pg.wait_for_timeout(500);t=await say_all(pg);print('  バッジなし',await C(pg,"W.id"),t[:1]);await C(pg,"S.course.g.gym=1")
        # 5. たたかい：お金と おにぎり
        y0=await C(pg,"S.yen");await C(pg,"S.hp={P:1};S.team=['P'];window.__wrong=0;wLoad('g2',10,8,0)");await pg.wait_for_timeout(400)
        await until(pg,"W.mons.length>0&&!W.busy",8000);await C(pg,"(()=>{const m=W.mons[0];wClick(m.x,m.y);})()")
        await until(pg,"getComputedStyle(document.getElementById('qbox')).display!=='none'",20000)
        print('5 どうぐボタン',await C(pg,"getComputedStyle(document.getElementById('itBtn')).display"));await pg.click('#itBtn')
        ok=await until(pg,"[...document.querySelectorAll('#choices button,.choices button,button')].some(b=>b.offsetParent&&b.textContent.includes('おにぎり'))",15000);await pg.screenshot(path='t_item.png')
        await pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.includes('おにぎり')).click()")
        ok2=await battle_through(pg);await pg.wait_for_timeout(900)
        print('  おにぎり',ok,ok2,await C(pg,"JSON.stringify([S.items.heal,tHp('P'),tMax('P')])"),'お金',y0,'→',await C(pg,"S.yen"),await C(pg,"[...document.querySelectorAll('#wToast div')].map(d=>d.textContent)"))
        # 6. 外で おにぎり
        await C(pg,"S.items.heal=1;S.hp={P:1};wItems()");await pg.wait_for_timeout(300);await pg.keyboard.press('Space');await pg.wait_for_timeout(400);print('6 外で',await C(pg,"[S.items.heal,tHp('P')]"))
        # 画面
        for mid in ['th1','th2','th3','tp']:
            await C(pg,f"wLoad('{mid}',13,7,0);wHud();wBanner()");await pg.wait_for_timeout(900);await pg.screenshot(path=f't_{mid}.png')
        await C(pg,"wLoad('town',19,20,2);wHud()");await pg.wait_for_timeout(600);await pg.screenshot(path='t_town.png')
        print('errors',errs);await b.close()
if __name__=='__main__':asyncio.run(main())
