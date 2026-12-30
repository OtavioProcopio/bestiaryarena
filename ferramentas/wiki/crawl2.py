# segunda fila: páginas citadas nas já baixadas. Rode depois de crawl.py, nunca ao mesmo tempo
import sys,json,re,time,collections,urllib.parse,urllib.error,os
from fetch import *
from bs4 import BeautifulSoup as B
L=C+'/crawl.log'
R=rules();have=set(os.listdir(C+'/html'));k=collections.Counter()
for f in have:
    m=B(open(C+'/html/'+f).read(),'html.parser').select_one('.mw-parser-output')
    for a in (m.select('a[href^="/wiki/"]:not(.new)') if m else []):
        t=urllib.parse.unquote(a['href'][6:]).split('#')[0].split('?')[0].replace('_',' ')
        if not re.match(r'(File|Category|Module|Template|Special|User|Talk|Meta|MediaWiki|Help|Blog)[ \w]*:',t): k[t]+=1
new=[t for t in k if urllib.parse.quote(t.replace(' ','_'),safe='')+'.html' not in have]
json.dump(new,open(C+'/todo2.json','w'));log=open(L,'a',buffering=1);print("2a fila",len(new),file=log)
for t in new[:120]:
    try: page(t,R);print("ok",t,file=log)
    except urllib.error.HTTPError as e:
        print("HTTP",e.code,t,file=log)
        if e.code in(403,429,503): print("PAREI",file=log);sys.exit(1)
    except Exception as e: print("ERR",t,repr(e),file=log)
print("FIM2",file=log)
