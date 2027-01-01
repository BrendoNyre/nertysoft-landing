from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    g=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1.6);g.goto('file:///tmp/cena/pag.html');g.wait_for_timeout(500);g.screenshot(path='tela.png')
    for i in('nav','foto','tit','txt','bot','card'): g.evaluate("i=>document.querySelectorAll('body>div').forEach(e=>e.style.visibility=e.id==i?'':'hidden')",i);g.locator('#'+i).screenshot(path=i+'.png')
    g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);g.goto('file:///tmp/cena/cel.html');g.wait_for_timeout(500);g.screenshot(path='cel.png')
