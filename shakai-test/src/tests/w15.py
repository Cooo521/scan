import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import dlg_done,C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,w=1500,h=760)
        await C(pg,"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{S.course[k].gym=1});S.st={g:{},intro:1};S.w={intro:1,m:'th2',x:15,y:7,d:0};wEnter()");await pg.wait_for_timeout(5200);await dlg_done(pg)
        await C(pg,"W.Z=.72;W.cache.clear();0");await pg.wait_for_timeout(700);await pg.screenshot(path='z_th2.png')
        await C(pg,"wLoad('tp',15,7,0);wHud()");await pg.wait_for_timeout(700);await pg.screenshot(path='z_tp.png')
        await C(pg,"S.own={h_straw:1,s_pink:1};S.wear={hat:'h_straw',shirt:'s_pink'};S.st.g.g=0;wResize();wLoad('cv_g',19,3,2);wHud()");await pg.wait_for_timeout(900);await pg.screenshot(path='z_grunt.png')
        print(errs);await b.close()
asyncio.run(main())
