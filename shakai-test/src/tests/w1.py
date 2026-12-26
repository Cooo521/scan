import asyncio,json,re,openpyxl,sys
from playwright.async_api import async_playwright
def prep():
    src=open('/home/claude/v2/index.html',encoding='utf8').read()
    src2=re.sub(r"const sleep=ms=>new Promise\(r=>setTimeout\(r,ms\)\)","const sleep=ms=>new Promise(r=>setTimeout(r,ms*(window.__fast||1)))",src);assert src!=src2
    open('/tmp/w_fast.html','w',encoding='utf8').write(src2)
wb=openpyxl.load_workbook('/home/claude/dbg/now.xlsx',read_only=True)
d=[r for r in wb['データ'].iter_rows(values_only=True) if r[0]=='yuri'][0]
REC=json.loads(''.join(str(d[3+i])[2:] for i in range(int(d[2]))));REC["manual"]=False;REC["days"]={};REC["gymIntro"]=1
ROWS=[r+['']*(8-len(r)) for r in json.load(open('/home/claude/dj/sheet.json'))['values'][1:] if r and r[0] and len(r)>5]
async def page(b,w=1280,h=720,fast=1,state=REC):
    prep();pg=await (await b.new_context(viewport={'width':w,'height':h})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    pg.on('console',lambda m:m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text and errs.append('console:'+m.text[:200]))
    await pg.add_init_script("try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('shakai_test_v1',%s)}}catch(e){}"%json.dumps(json.dumps(state)))
    await pg.add_init_script(open('/home/claude/rika/fake.js').read()+";window.__fast=%s;"%fast)
    await pg.goto('file:///tmp/w_fast.html');await pg.wait_for_timeout(900)
    await pg.evaluate("(rows)=>{window.__wrong=0;window.__delay=120;window.__shiny=1e-9;useRows(rows);if(!window.__nolap){S.days[today()]=seq().length;save();}}",ROWS)
    return pg,errs
if __name__=='__main__':
    async def main():
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
            pg,errs=await page(b)
            # 地図の たしかめ：行の長さ、入口・人・かんばんに たどりつけるか
            r=await pg.evaluate("""()=>{const out=[];for(const id of Object.keys(WMAPS)){let m;try{m=wBuild(id);}catch(e){out.push(id+': '+e.message);continue;}
              const d=m.def,st=id==='town'?[5,11]:id==='g1'?[1,8]:id==='h3'?[2,9]:id==='p1'?[4,8]:id==='h3b'?[1,9]:/b$|g2/.test(id)?[1,8]:[2,8];const seen=new Set([st+'']),q=[st];
              const free=(x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h&&wWalkT(m.base[y][x])&&!m.block[y][x];if(!free(st[0],st[1]))out.push(id+': 出発点が 歩けない');
              while(q.length){const[x,y]=q.shift();for(const[dx,dy]of W_D){const k=(x+dx)+','+(y+dy);if(!seen.has(k)&&free(x+dx,y+dy)){seen.add(k);q.push([x+dx,y+dy]);}}}
              const near=(x,y)=>[[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>seen.has((x+a)+','+(y+b)));
              for(const k in m.door){const[x,y]=k.split(',').map(Number);if(m.door[k].any?!near(x,y):!seen.has(x+','+(y+1)))out.push(id+': 入口 '+k+' の前に 行けない');}
              for(const n of (typeof d.npcs==='function'?[]:d.npcs||[])){if(!free(n[0],n[1]))out.push(id+': 人 '+n[5]+' が 歩けない所に いる');else if(!seen.has(n[0]+','+n[1]))out.push(id+': 人 '+n[5]+' に 行けない');}
              for(const s of d.signs||[]){if(!near(s[0],s[1]))out.push(id+': かんばん '+s[0]+','+s[1]+' に 行けない');if(!wWalkT(d.rows[s[1]][s[0]]))out.push(id+': かんばん '+s[0]+','+s[1]+' の 下が 地面でない');}
              for(const k in m.warp){if(!seen.has(k))out.push(id+': 出口 '+k+' に 行けない');const v=m.warp[k],t=wBuild(v.to);if(!(wWalkT(t.base[v.y][v.x])&&!t.block[v.y][v.x]))out.push(id+': 出口の 行き先が 歩けない');}
              const tl=m.tall.filter(([x,y])=>seen.has(x+','+y)).length;out.push(id+': '+m.w+'x'+m.h+' 歩ける '+seen.size+' 草むら '+tl+'/'+m.tall.length+' 入口 '+Object.keys(m.door).length);}
              return out;}""")
            print('\n'.join(r))
            for mid,x,y in [('g2',14,8),('h1b',14,6),('h2b',16,8),('h3b',13,7),('p1b',14,7),('g1',25,8)]:
                await pg.evaluate("([m,x,y])=>{Date.prototype.getHours=()=>12;S.course.g.gym=1;S.course.h1.gym=1;S.course.h2.gym=1;S.course.h3.gym=1;S.course.p.gym=1;S.w={m,x,y,d:0,intro:1};wEnter();}",[mid,x,y]);await pg.wait_for_timeout(1300);await pg.screenshot(path=f'm_{mid}_{x}.png')
            print('errors',errs);await b.close()
    asyncio.run(main())
