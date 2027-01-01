from PIL import Image
import glob,os
D='/home/claude/nertysoft-landing/assets/abertura/'
for pre,o,n,q in (('pc','p',111,77),('cel','c',79,75)):
    L=sorted(glob.glob(f'/tmp/cena/f/{pre}_*.png'));assert len(L)==n,len(L);t=0
    for i,f in enumerate(L): s=f'{D}{o}-{i:03d}.webp';Image.open(f).convert('RGB').save(s,quality=q if i else 88,method=6);t+=os.path.getsize(s)
    print(pre,len(L),t//1024,'KB')
