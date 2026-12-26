import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,w=900,h=420)
        await C(pg,"document.body.innerHTML='<div style=\"display:flex;gap:20px;padding:20px;background:#cfe8ff\">'+['moyamon','wasureo','omoikane'].map(id=>'<div style=\"width:260px;text-align:center;font:700 18px sans-serif\"><div style=\"width:260px;height:260px\">'+artSvg(id)+'</div>'+monName(id)+'</div>').join('')+'</div>';0")
        await pg.wait_for_timeout(400);await pg.screenshot(path='s_art.png');print(errs);await b.close()
asyncio.run(main())
