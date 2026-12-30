"""Confere a base com as fórmulas da própria wiki e checa referências. Uso: python3 validar.py ../../dados"""
import json,sys,math
J=lambda n:json.load(open(f"{sys.argv[1]}/{n}.json",encoding="utf8"))
c=J('criaturas')['criaturas'];e=J('equipamentos')['equipamentos'];m=J('mapas')['mapas'];x=J('formulas')['experiencia_criatura']['niveis'];p=J('mecanicas')['paginas']
def scale(s,l,g=20): return math.ceil(round(s*.2+s*.8*(l/50+g/20)/2,9))
def xp(l):
    r=math.floor(l*(.00970941*1.14111**l+1)*(l-1)*562.5+.5); return r-r%250
ruim=[(a['nome'],k,v) for a in c for k,v in a['atributos'].items() if v and 'nv99' in v and v['nv50']!=v['nv99'] and scale(v['nv50'],99)!=v['nv99']]
n=sum(1 for a in c for v in a['atributos'].values() if v and 'nv99' in v and v['nv50']!=v['nv99'])
print("atributos nv99 = scaleStat:",n-len(ruim),"de",n,ruim)
r=[(i['nivel'],i['xp_total'],xp(i['nivel'])) for i in x if i['xp_total']!=xp(i['nivel'])]
print("xp da tabela = formula:",len(x)-len(r),"de",len(x),r)
cn={a['nome'] for a in c};en={a['nome'] for a in e};mn={a['nome'] for a in m}
erro=[(a['nome'],i) for a in m for f in a['formacoes'] for i in f['inimigos'] if i['criatura'] not in cn or type(i['nivel']) is not int or set(i['equipamentos'])-en]
erro+=[(a['nome'],q) for a in e if a['obtencao'] for k in('mapas','mapas_impulsionados','raids') for q in a['obtencao'][k] if q not in mn]
erro+=[a.get('nome',a.get('pagina')) for a in c+e+m+p if not a['fontes'] or not all(f['url'] for f in a['fontes'])]
erro+=[a['nome'] for a in m if not a['formacoes']]
print("referencias quebradas:",erro); sys.exit(bool(erro or ruim))
