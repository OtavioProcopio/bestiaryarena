"""Busca educada: só caminhos permitidos pelo robots.txt (grupo *), 1 req / 2 s, com cache."""
import re,sys,time,os,urllib.request,urllib.parse,urllib.error
BASE="https://bestiaryarena.wiki.gg"; UA="bestiaryarena-db-builder/0.1 (AI agent run on behalf of one player; ~1 req per 2s)"
C=os.environ.get("WIKI_CACHE","cache-wiki"); os.makedirs(C+"/html",exist_ok=True)
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":UA}),timeout=40).read()
def rules():
    p=C+"/robots.txt"
    if not os.path.exists(p): open(p,"wb").write(get(BASE+"/robots.txt"))
    out=[];agents=[];last=None
    for l in open(p,encoding="utf8"):
        l=l.split("#")[0].strip()
        if ":" not in l: continue
        k,v=[x.strip() for x in l.split(":",1)];k=k.lower()
        if k=="user-agent":
            if last!="ua": agents=[]
            agents.append(v);last="ua"
        else:
            last=k
            if k in("allow","disallow") and "*" in agents and v: out.append((k,v))
    return out
def allowed(path,R):
    best=(-1,True)
    for k,v in R:
        rx=re.escape(v).replace(r"\*",".*")
        if rx.endswith(r"\$"): rx=rx[:-2]+"$"
        if re.match(rx,path) or re.match(rx,urllib.parse.unquote(path)):
            if len(v)>best[0] or (len(v)==best[0] and k=="allow"): best=(len(v),k=="allow")
    return best[1]
def fn(t): return C+"/html/"+urllib.parse.quote(t.replace(" ","_"),safe="")+".html"
def page(t,R):
    f=fn(t)
    if os.path.exists(f): return open(f,encoding="utf8").read()
    path="/wiki/"+urllib.parse.quote(t.replace(" ","_"),safe="/:(),'!")
    if not allowed(path,R): raise PermissionError("robots: "+path)
    time.sleep(2); b=get(BASE+path); open(f,"wb").write(b); return b.decode("utf8")
if __name__=="__main__":
    R=rules()
    for t in sys.argv[1:]:
        try: print(t,len(page(t,R)))
        except urllib.error.HTTPError as e:
            print(t,"HTTP",e.code,e.headers.get("Retry-After"))
            if e.code in(403,429,503): sys.exit(1)
        except PermissionError as e: print(e)
