"""Essais sans écran (Chrome + swiftshader). Le jeu se charge depuis index.html, Three.js r128 depuis outils/three.min.js.
  python3 outils/essai.py eval  fichier.js              -> évalue une expression JS dans le jeu, affiche le résultat et les erreurs
  python3 outils/essai.py photo sortie.png "<js>" [l h]  -> pose la scène (window.PHOTO={pos:[x,y,z],at:[x,y,z]} fixe la caméra), capture d'écran
  python3 outils/essai.py tel   sortie.png "<js>" [l h]  -> pareil, en téléphone tactile (HUD visible)
"""
import asyncio,sys,os
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
async def main():
    mode=sys.argv[1]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        tel=mode=='tel'
        w,h=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else ((820,1000) if tel else (1100,700))
        pg=await b.new_page(viewport={'width':w,'height':h},**({'is_mobile':True,'has_touch':True,'device_scale_factor':2} if tel else {}))
        logs=[];pg.on('pageerror',lambda e:logs.append(str(e)))
        await pg.route('**/three.min.js',lambda r:r.fulfill(path=os.path.join(ROOT,'outils','three.min.js'),content_type='text/javascript'))
        await pg.goto('file://'+os.path.join(ROOT,'index.html'));await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(1200)
        await (pg.tap if tel else pg.click)('#btnStart');await pg.wait_for_timeout(500)
        if mode=='eval':
            print(await pg.evaluate(open(sys.argv[2]).read()))
        else:
            await pg.evaluate(sys.argv[3]);await pg.wait_for_timeout(2500)
            if not tel:await pg.evaluate("document.querySelectorAll('.panel,#camBtns,#hotbar,#toolBtn,#toast').forEach(e=>e.style.visibility='hidden')")
            await pg.screenshot(path=sys.argv[2])
        print('erreurs :',logs or 'aucune');await b.close()
asyncio.run(main())
