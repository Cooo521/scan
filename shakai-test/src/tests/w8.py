import asyncio
from playwright.async_api import async_playwright
from w1 import page
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg,errs=await page(b)
        r=await pg.evaluate("""()=>{const f=(a,t)=>{const q=QSALL.find(x=>x.a===a);return q?isMatch(q,t):'なし';};
          let n=0,ok=0;for(const q of QSALL){const A=ALIAS[q.id];if(!A)continue;for(const a of A){n++;if(isMatch(q,a))ok++;}}
          return {控訴:f('控訴','酵素'),徳政一揆:f('徳政一揆','特性 一揆'),子ども:f('子どもの権利条約','子供の権利条約'),摂政:f('摂政','セッション'),摂政まちがい:f('摂政','関白'),象徴:f('象徴','小腸'),問題数:QSALL.length,言い方:n,通る:ok,シートに無いID:Object.keys(ALIAS).filter(k=>!QSALL.some(q=>q.id===k)).length};}""")
        print(r,errs);await b.close()
asyncio.run(main())
