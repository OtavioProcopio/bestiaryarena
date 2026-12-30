import sys,json,urllib.parse,urllib.error
from fetch import *
from bs4 import BeautifulSoup as B
R=rules()
def links(t,sel='.mw-category-generated a[href^="/wiki/"]'):
    s=B(page(t,R),'html.parser')
    return [urllib.parse.unquote(a['href'][6:]).replace('_',' ') for a in s.select(sel)]
todo=[]
for c in ["Maps","Creatures","Equipment","Game Mechanics","Features","Loot"]:
    todo+=links("Category:"+c)
todo+=["Rookgaard","Carlin","Folda","Ab'Dendriel","Kazordoon","Venore","Ankrahmun","Edron","Regions","Rewards","Stats","Runes","Attack Damage","Ability Power","Armor","Magic Resist","Hitpoints","Attack Speed","Movement Speed","Lifesteal","Damage","Physical damage","Magic damage","True damage","Formulas","Awakening","Awakened","The Mountain Fortress","The Sweaty Cyclop's Forge","Auto-attack","Ability","Poison","Burn","Bleeding","Stun","Roles","Shiny","Summon-only creatures","Unobtainable","Paw and Fur Society","Rookgaard Quest","Speedrun","Map stats","Leaderboards","Daycare","Creature Products","Hunting Tasks","Extensions","Creatures","Equipment","Bestiary Arena Wiki","Genes","Experience","Battle","Rank points","Creature farming","Gold farming","Upgrades","Stamina","Items","Exaltation Chest","Raids","Daily Boosted Maps","Starters guide"]
todo=[t for t in dict.fromkeys(todo) if not t.startswith(('Category:','File:'))]
json.dump(todo,open(C+'/todo.json','w'))
log=open(C+'/crawl.log','a',buffering=1);bad=0
print(len(todo),file=log)
for t in todo:
    try: page(t,R);print("ok",t,file=log)
    except urllib.error.HTTPError as e:
        print("HTTP",e.code,t,file=log)
        if e.code in(403,429,503): print("PAREI",file=log);sys.exit(1)
    except PermissionError as e: print("robots",e,file=log)
    except Exception as e:
        bad+=1;print("ERR",t,repr(e),file=log)
        if bad>5: sys.exit(1)
print("FIM",file=log)
