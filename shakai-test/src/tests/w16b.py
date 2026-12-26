import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b)
        await C(pg,"Date.prototype.getHours=()=>12;S.days={};S.days[today()]=2;save();goHome()");await pg.wait_for_timeout(600)
        await pg.screenshot(path='g_home0.png',clip={'x':400,'y':200,'width':480,'height':260});print((await pg.inner_text('.hs.go')).replace('\n',' '),errs);await b.close()
asyncio.run(main())
