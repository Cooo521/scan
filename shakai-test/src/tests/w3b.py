import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.12)
        await C(pg,"Date.prototype.getHours=()=>12;CKEY.forEach(k=>{S.course[k].gym=1});S.w={intro:1,m:'h3',x:14,y:8,d:0};wEnter()");await pg.wait_for_timeout(1500);await dlg_done(pg)
        await C(pg,"W.train.t=0")
        for i in range(6):
            await pg.wait_for_timeout(1500);print(await C(pg,"JSON.stringify([W.train,W.busy,!!W.dlg,W.id,W.t.toFixed(1)])"))
        print('errors',errs);await b.close()
asyncio.run(main())
