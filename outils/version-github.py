# Prépare la version affichée par GitHub Pages, où le site vit dans un sous-dossier :
#   npx vite build --base /devvmusicc/ --outDir <temp> --emptyOutDir
#   python3 outils/version-github.py devvmusicc <sortie> <temp>
import sys,re,shutil,pathlib
base,out=sys.argv[1].strip('/'),pathlib.Path(sys.argv[2]); src=pathlib.Path(sys.argv[3])
if out.exists(): shutil.rmtree(out)
shutil.copytree(src,out); D='|'.join(re.escape(p.name) for p in src.iterdir() if p.name!='index.html')
r=re.compile(r'''(?<=["'`(=,\s])/(?=(?:%s)(?:[/"'`)?#]|\$\{|$))'''%D); n=0; restes=[]
for f in out.rglob('*'):
    if f.suffix in('.html','.js','.css','.svg','.json'):
        t=f.read_text(); t,k=r.subn(f'/{base}/',t); n+=k
        t,k=re.subn(r'''href=(["'`])/\1''',rf'href=\1/{base}/\1',t); n+=k
        f.write_text(t)
        restes+=[f'{f.name}: {m.group(0)[:90]}' for m in re.finditer(r'''.{25}(?<!%s)/(?:%s)/.{30}'''%(re.escape(base),D),t) if '/'+base not in m.group(0)]
        restes+=[f'{f.name}: {m.group(0)}' for m in re.finditer(r'''.{30}["'`]/(?:\$\{|["'`]).{25}''',t)]
        restes+=[f'{f.name}: {m.group(0)}' for m in re.finditer(r'.{25}(?:pathname|assetsURL|location\.origin).{40}',t)]
(out/'.nojekyll').write_text(''); print(n,'chemins'); print('\n'.join(restes[:40]))
