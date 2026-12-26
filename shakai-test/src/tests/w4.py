import asyncio
from playwright.async_api import async_playwright
from w1 import page
from w2 import until,dlg_done,C
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b,fast=.15)
        await C(pg,"goHome()");await pg.wait_for_timeout(500);await pg.screenshot(path='r_room.png',clip={'x':400,'y':0,'width':480,'height':720})
        await C(pg,"S.w={m:'town',x:14,y:9,d:0,intro:1};wEnter()");await pg.wait_for_timeout(900)
        await C(pg,"wMenu(true);wMenuGo(1)");await pg.wait_for_timeout(500);await pg.screenshot(path='r_badge.png')
        await C(pg,"$('sheet').classList.remove('on');wMenu(true);wMenuGo(2)");await pg.wait_for_timeout(500);await pg.screenshot(path='r_map.png')
        await C(pg,"$('sheet').classList.remove('on')");await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.keyboard.press('ArrowDown');await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(200);await pg.screenshot(path='r_menu.png')
        await pg.keyboard.press('Escape');await C(pg,"wLoad('g1',25,7,3);wHud()");await pg.wait_for_timeout(500);await pg.keyboard.press('Space');await pg.wait_for_timeout(900);await pg.screenshot(path='r_gymask.png')
        print(errs);await b.close()
asyncio.run(main())
