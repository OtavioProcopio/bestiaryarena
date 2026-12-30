"""Gera dados/*.json a partir do cache HTML da wiki. Uso: python3 build.py CACHE SAIDA"""
import re,sys,json,os,unicodedata,urllib.parse
from bs4 import BeautifulSoup as B
from lua import load
C,OUT=sys.argv[1],sys.argv[2]; BASE="https://bestiaryarena.wiki.gg/wiki/"
SEM_TEXTO=set()
def fn(t): return f"{C}/html/{urllib.parse.quote(t.replace(' ','_'),safe='')}.html"
def url(t): return BASE+urllib.parse.quote(t.replace(' ','_'),safe="/:(),'!")
def slug(t):
    t=unicodedata.normalize('NFKD',t.replace("'","")).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',t).strip('-')
def clean(s): 
    s=re.sub(r'\s+',' ',s.replace('\xa0',' ')).strip()
    return re.sub(r'\s+([.,;:)!?])',r'\1',s)
def text(el):
    el=B(str(el),'html.parser')
    for m in el.select('.mwe-math-element'):
        a=m.select_one('annotation'); m.replace_with(' $'+(a.get_text() if a else m.get_text())+'$ ')
    for x in el.select('style,script,.mw-editsection'): x.decompose()
    for i in el.select('img'): i.replace_with(' ['+re.sub(r'(\.(png|gif|jpg|webp))+$','',i.get('alt',''),flags=re.I)+'] ')
    return clean(el.get_text())
class Page:
    def __init__(s,t):
        s.t=t;s.ok=os.path.exists(fn(t))
        if not s.ok: return
        d=B(open(fn(t),encoding='utf8').read(),'html.parser')
        s.nome=clean(d.select_one('#firstHeading').get_text()); s.url=url(s.nome)
        lm=d.select_one('#footer-info-lastmod'); m=re.search(r'edited on (.+?),',lm.get_text()) if lm else None
        s.edit=m[1] if m else None
        s.b=d.select_one('.mw-parser-output')
        for x in s.b.select('#toc,.toc,style,script'): x.decompose()
        s.box={x['data-source']:text(x.select_one('.pi-data-value') or x) for x in s.b.select('aside [data-source]')}
        for x in s.b.select('aside'): x.decompose()
        s.sec=[];cur=["",0,[],[]]
        def walk(node):
            nonlocal cur
            for e in node.children:
                n=getattr(e,'name',None)
                if n is None:
                    if type(e).__name__=='NavigableString' and clean(str(e)): cur[2].append(clean(str(e)))
                    continue
                if re.fullmatch('h[1-6]',n):
                    s.sec.append(cur);cur=[text(e),int(n[1]),[],[]]
                elif n=='table': cur[3].append(e)
                elif n=='div' and 'tabber' in (e.get('class') or []):
                    for a in e.select('.tabber__panel'):
                        lab=e.select_one('#'+re.sub(r'([^\w-])',r'\\\1',a.get('aria-labelledby','')));base=cur[0]
                        s.sec.append(cur);cur=[f"{base} / {text(lab) if lab else a.get('id')}",cur[1],[],[]];walk(a)
                elif n in('div','section','center') and e.select('h2,h3,h4,h5,table'): walk(e)
                else:
                    if n in('ul','ol'): tx='\n'.join('- '+text(li) for li in e.find_all('li',recursive=False))
                    else: tx=text(e)
                    if tx and tx!='-': cur[2].append(tx)
        walk(s.b); s.sec.append(cur)
    def get(s,*names):
        for h,l,p,t in s.sec:
            if h.lower() in names: return '\n'.join(p) or None
    def src(s): return {"pagina":s.nome,"url":s.url,"editada_em":s.edit}
def grid(tb):
    """tabela -> linhas, expandindo rowspan/colspan"""
    rows=[];carry={}
    for tr in tb.select('tr'):
        if tr.find_parent('table') is not tb: continue
        r=[];c=0;cells=tr.find_all(['td','th'],recursive=False)
        def fill():
            nonlocal c
            while c in carry:
                v,n=carry[c]; r.append(v)
                if n<=1: del carry[c]
                else: carry[c]=(v,n-1)
                c+=1
        for td in cells:
            fill();v=text(td)
            def num(a):
                try:return max(1,int(td.get(a,1)))
                except ValueError:return 1
            rs,cs=num('rowspan'),num('colspan')
            for _ in range(cs):
                r.append(v)
                if rs>1: carry[c]=(v,rs-1)
                c+=1
        fill();rows.append(r)
    return rows
def modsrc(n): 
    p=Page(n);return p.src()
def stat(v,ob):
    if v is None: return None
    if isinstance(v,(int,float)): return {"nv50":v,"nv99":v} if ob else {"valor":v}
    m=re.fullmatch(r'\s*([\d.]+)\s*\(([\d.]+)\)\s*',v); f=lambda x: float(x) if '.' in x else int(x)
    if m: return {"nv50":f(m[1]),"nv99":f(m[2])}
    return {"nv50":f(v),"nv99":f(v)} if ob and re.fullmatch(r'[\d.]+',v) else {"texto":v}
def dump(n,meta,**kw):
    json.dump({"meta":{"licenca":"CC BY-SA 4.0 (Bestiary Arena Wiki, wiki.gg)","coletado_em":"2026-12-30",**meta},**kw},open(f"{OUT}/{n}.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
os.makedirs(OUT,exist_ok=True)
cd,_=load(C+'/lua/CreatureData.lua');ed,_=load(C+'/lua/EquipmentData.lua');md,_=load(C+'/lua/MapsData.lua');rd,_=load(C+'/lua/RegionsData.lua')
todo=json.load(open(C+'/todo.json'))+(json.load(open(C+'/todo2.json')) if os.path.exists(C+'/todo2.json') else [])
def cat(c):
    f=f"{C}/html/{urllib.parse.quote('Category:'+c,safe='')}.html"
    s=B(open(f,encoding='utf8').read(),'html.parser')
    return [urllib.parse.unquote(a['href'][6:]).replace('_',' ') for a in s.select('.mw-category-generated a[href^="/wiki/"]')]
rel={"sem_pagina":[],"sem_habilidade":[],"sem_inimigos":[],"sem_efeito":[],"so_na_categoria":{}}
# criaturas
ms=modsrc("Module:CreatureData/Data");cr=[]
for n,x in cd.items():
    p=Page(n if n!="Monster Cauldron" else "Monster Cauldron (creature)")
    un=bool(x.get('is_unobtainable'));ob=not un
    r={"id":slug(n),"nome":n,"situacao":"nao_obtenivel" if un else "evento" if x.get('is_event') else "obtenivel","papeis":x.get('roles') or [],
     "atributos":{k:stat(x.get(o),ob) for k,o in [("vida","hitpoints"),("ataque","attack"),("poder_habilidade","ability_power"),("armadura","armor"),("resistencia_magica","magic_resist")]},
     "velocidade_ataque":x.get('attack_speed'),"velocidade_movimento":x.get('movement_speed'),"venenosa":x.get('is_poisonous'),
     "escala_ad":x.get('scales_ad') or None,"escala_ap":x.get('scales_ap') or None,"alcance":None,"habilidade":None,"fontes":[ms]}
    if p.ok:
        a=p.get('ability','abilities','spell');r["fontes"].append(p.src())
        if a:
            m=re.search(r'(?:has|and) (?:a|an) (?:base )?cooldown of ([\d.]+) ?s|base cooldown is ([\d.]+) ?s|\(([\d.]+)s cooldown\)|ability has a cooldown of ([\d.]+) ?s',a)
            m=next(filter(None,m.groups()),None) if m else None
            ra=re.search(re.escape(n)+r'(?: also)? has a (?:base )?range of (\d+) tiles?',a+' '+(p.get('notes') or ''))
            if ra: r["alcance"]=int(ra[1])
            r["habilidade"]={"texto":a,"recarga_s":float(m) if m else None,"valores":[{"base":float(b),"coef":float(k.rstrip('%'))/(100 if '%' in k else 1),"por":q.lower(),"trecho":fr.strip()} for fr in re.split(r'(?<=[.!?])\s+|\n',a) for b,k,q in re.findall(r'(\d+(?:\.\d+)?) ?\(\+ ?(\d+(?:\.\d+)?%?) (?:per )?(ability power|attack damage)',fr,re.I)],"cita_despertar":bool(re.search('awaken',a,re.I))}
        r["local"]=p.get('location','locations');r["notas"]=p.get('notes');r["estrategia"]=p.get('strategy')
    else: rel["sem_pagina"].append(n)
    if not r["habilidade"]: rel["sem_habilidade"].append(n)
    cr.append(r)
rel["so_na_categoria"]["criaturas"]=[t for t in cat("Creatures") if t not in cd]
dump("criaturas",{"atributos":"100% de genes; nv50 e nv99 como na wiki. Em criaturas nao obteniveis a wiki da um valor unico sem dizer o nivel (campo 'valor')."},criaturas=cr)
# equipamentos
ms=modsrc("Module:EquipmentData/data");T=ed.pop('_Tiers');eq=[]
sp=lambda v:[y.strip() for y in v.split(',')] if v else []
for n in dict.fromkeys(list(ed)+cat("Equipment")):
    x=ed.get(n);p=Page(n);r={"id":slug(n),"nome":n,"no_modulo_de_dados":bool(x),"efeito":None,
      "obtencao":{"bau_exaltacao":x['chest']=="Yes","mapas":sp(x['Map']),"mapas_impulsionados":sp(x['BoostedMap']),"raids":sp(x['Raid'])} if x else None,"fontes":[ms] if x else []}
    if p.ok:
        r["efeito"]=p.get('notes','effect','ability');r["fontes"].append(p.src())
        if not x: r["infobox"]=p.box
    else: rel["sem_pagina"].append(n)
    if not r["efeito"]: rel["sem_efeito"].append(n)
    eq.append(r)
dump("equipamentos",{"nota":"Cada equipamento sorteia UM atributo (vida, ataque ou poder de habilidade); o valor depende so do tier. custo = po para subir ao proximo tier."},
 tiers=[{"tier":i+1,"cor":k,"vida":T[k]['hp'],"ataque":T[k]['ad'],"poder_habilidade":T[k]['ap'],"custo_proximo_tier_po":T[k]['cost'] or None,"fontes":[ms]} for i,k in enumerate(["Grey","Green","Blue","Purple","Yellow"])],equipamentos=eq)
# mapas
ERR={"Posion Spider":"Poison Spider","Dwarfs":"Dwarf"} # erros de grafia na wiki, corrigidos
ms=modsrc("Module:MapsData/data");mp=[];names={slug(n) for n in list(ed)+cat("Equipment")};cn={slug(n):n for n in cd}
for n,x in md.items():
    p=Page(n);r={"id":slug(n),"nome":n,"regiao":x['region'],"ordem":x['order'],"tipo":x['type'] or "normal","expansao":x['expansion'] or None,"dificuldade":x['difficulty'],"stamina":x['stamina'],
     "pontos_rank_max":x.get('max_rank_points'),"criaturas":x['creatures'],"formacoes":[],"limite_time":(x['max_rank_points']+1)//2 if x.get('max_rank_points') else None,"limite_time_origem":"derivado: pontos_rank_max = 2*limite - 1 (formula em Rank points)" if x.get('max_rank_points') else None,"posicoes":None,"casas_bloqueadas":None,"fontes":[ms]}
    if p.ok:
        r["fontes"].append(p.src());outras=[]
        for h,l,par,tabs in p.sec:
            for tb in tabs:
                g=grid(tb);hd=[c.lower() for c in g[0]] if g else []
                if 'creature' in hd and 'level' in hd and h.lower() not in('speedrun',) and not re.search('speedrun|ticks|setup|battling|farm',h.lower()):
                    es=[]
                    for row in g[1:]:
                        if len(row)<len(hd): row=row+['']*(len(hd)-len(row))
                        d=dict(zip(hd,row));nm=re.sub(r'\s*\[.*?\]\s*','',d['creature']) or d['creature'];e={"criatura":ERR.get(nm,nm),"nivel":int(d['level']) if d['level'].isdigit() else d['level'] or None,"equipamentos":[i for i in re.findall(r'\[(.+?)\]',d.get('equipment','')) if i],"equipamento_texto":d.get('equipment') or None}
                        if 'genes' in d:e["genes"]=d['genes'] or None
                        es.append(e)
                    r["formacoes"].append({"secao":h,"inimigos":es})
                else: outras.append({"secao":h,"linhas":g})
        r["tabelas"]=outras;r["textos"]={h or "intro":'\n'.join(q) for h,l,q,_ in p.sec if q}
    else: rel["sem_pagina"].append(n)
    if not r["formacoes"]: rel["sem_inimigos"].append(n)
    mp.append(r)
rel["so_na_categoria"]["mapas"]=[t for t in cat("Maps") if t not in md]
dump("mapas",{"nota":"posicoes e casas_bloqueadas nao existem em texto na wiki (null = lacuna). limite_time e derivado. Mapas de 16 andares tem uma formacao por andar; stamina e limite do topo valem so para o andar 1."},mapas=mp)
ms=modsrc("Module:RegionsData/data");rg=[]
for n,x in sorted(rd.items(),key=lambda k:k[1]['order']): rg.append({"id":slug(n),"nome":n,**{k:v for k,v in x.items()},"fontes":[ms,Page(n).src()] if Page(n).ok else [ms]})
dump("regioes",{},regioes=rg)
# mecanicas: tudo o mais
seen={'Monster Cauldron (creature)'}|set(cd)|set(ed)|set(md)|set(rd)|set(cat("Equipment"));me=[];done=set()
for t in todo+["Genes","Experience","Battle","Rank points","Creature farming","Gold farming","Upgrades","Stamina","Items","Exaltation Chest","Raids","Daily Boosted Maps","Starters guide","Codex","Trophy Room"]:
    if t in seen or t in done: continue
    done.add(t);p=Page(t)
    if not p.ok or p.nome in {m["pagina"] for m in me}: continue
    me.append({"id":slug(p.nome),"pagina":p.nome,"secoes":[{"titulo":h or "intro","texto":'\n'.join(q),"tabelas":[grid(z) for z in tb]} for h,l,q,tb in p.sec if q or tb],"fontes":[p.src()]})
dump("mecanicas",{"nota":"Texto e tabelas das paginas de mecanica, recompensa e progressao, em ingles como na wiki."},paginas=me)
# formulas (toda formula matematica da wiki, literal)
fo=[]
for q in sorted(os.listdir(C+'/html')):
    t=urllib.parse.unquote(q[:-5]).replace('_',' ')
    if t.startswith(('Category:','Module:')): continue
    p=Page(t)
    if not p.ok or not p.b: continue
    for h,l,par,_ in p.sec:
        for i in par:
            for z in re.findall(r'\$(.+?)\$',i): fo.append({"pagina":p.nome,"secao":h,"expressao":z,"fontes":[p.src()]})
cod=[{"nome":k,"pagina":q,"texto":'\n'.join(i for _,_,z,_ in Page(q).sec for i in z),"fontes":[Page(q).src()]} for k,q in [("scaleStat","Creature Value"),("experiencia","Experience Formula")] if Page(q).ok]
xp=Page("Experience");tx=[]
for h,l,q,tb in xp.sec:
    for z in tb:
        for w in grid(z)[1:]:
            f=lambda v:int(v.replace(',','')) if re.fullmatch(r'[\d,]+',v) else None
            if len(w)>=3 and f(w[0]) is not None: tx.append({"nivel":f(w[0]),"xp_total":f(w[1]),"xp_proximo":f(w[2])})
dump("formulas",{"nota":"Formulas marcadas como matematica na wiki, em texto linear. A de nota (maxGrade) perdeu a chave de casos: 0 se maxTeamSize <= 1, senao maxTeamSize+1. Outras regras numericas estao em prosa em mecanicas.json."},formulas=fo,codigo=cod,experiencia_criatura={"niveis":tx,"fontes":[xp.src()]})
print("formulas",len(fo),"xp",len(tx))
json.dump(rel,open(f"{C}/relatorio.json","w"),ensure_ascii=False,indent=1)
print(len(cr),len(eq),len(mp),len(rg),len(me));print(json.dumps(rel,ensure_ascii=False)[:3000])
