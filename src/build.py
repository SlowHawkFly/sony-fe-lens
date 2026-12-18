# 用法: python3 src/build.py YYYY/MM/DD  -> 在 repo 根目錄產生 index.html
import sys, os
src=os.path.dirname(os.path.abspath(__file__))+'/'
snap=sys.argv[1] if len(sys.argv)>1 else 'unknown'
t=open(src+'template.html',encoding='utf-8').read()
def d(n): return open(src+n,encoding='utf-8').read().strip().replace('`','').replace('${','')
t=t.replace('__SNAP__',snap).replace('__P__',d('data_p.txt')).replace('__Z__',d('data_z.txt')).replace('__M__',d('data_m.txt'))
t=t.replace('__APP__',open(src+'app.js',encoding='utf-8').read())
open(os.path.join(src,'..','index.html'),'w',encoding='utf-8').write(t)
print(len(t.encode()))
