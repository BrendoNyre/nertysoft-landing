from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':1200,'height':900},device_scale_factor=1.6);g.goto('file:///tmp/cena/pecas2.html');g.wait_for_timeout(500)
    for i in('b1','b2','b3','b4','tc','q1','q2','q3','bu','re'): g.locator('#'+i).screenshot(path=i+'.png')
