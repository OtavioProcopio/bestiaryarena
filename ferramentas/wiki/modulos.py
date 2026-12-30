"""Extrai o texto Lua das quatro páginas Module: (via /wiki/, permitido pelo robots.txt)."""
import os
from bs4 import BeautifulSoup as B
from fetch import C,page,rules
R=rules();os.makedirs(C+"/lua",exist_ok=True)
for t in ["Module:CreatureData/Data","Module:EquipmentData/data","Module:MapsData/data","Module:RegionsData/data"]:
    x=max((p.get_text() for p in B(page(t,R),"html.parser").select("pre")),key=len)
    open(f"{C}/lua/{t.split(':')[1].split('/')[0]}.lua","w",encoding="utf8").write(x)
