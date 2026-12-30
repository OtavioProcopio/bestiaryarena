import re
class P:
    """Leitor mínimo de tabelas Lua literais (não executa nada)."""
    def __init__(s,t): s.t=t;s.i=0
    def ws(s):
        while True:
            m=re.compile(r'\s+|--\[\[.*?\]\]|--[^\n]*',re.S).match(s.t,s.i)
            if not m: return
            s.i=m.end()
    def val(s):
        s.ws();c=s.t[s.i]
        if c=='{': return s.tab()
        if c in '"\'':
            m=re.compile(r'"((?:\\.|[^"\\])*)"|\'((?:\\.|[^\'\\])*)\'').match(s.t,s.i);s.i=m.end()
            return re.sub(r'\\(.)',r'\1',m[1] if m[1] is not None else m[2])
        m=re.compile(r'true|false|nil|-?\d+(?:\.\d+)?').match(s.t,s.i)
        if not m: raise ValueError(s.t[s.i-40:s.i+40])
        s.i=m.end();v=m[0]
        return {'true':True,'false':False,'nil':None}[v] if v in('true','false','nil') else (float(v) if '.' in v else int(v))
    def tab(s):
        s.i+=1;d={};l=[]
        while True:
            s.ws()
            if s.t[s.i]=='}': s.i+=1;return d if d or not l else l
            m=re.compile(r'\[\s*"((?:\\.|[^"\\])*)"\s*\]\s*=|([A-Za-z_]\w*)\s*=').match(s.t,s.i)
            if m:
                k=re.sub(r'\\(.)',r'\1',m[1]) if m[1] is not None else m[2]
                s.i=m.end();v=s.val()
                if k in d: s.dup.append(k)
                d[k]=v
            else: l.append(s.val())
            s.ws()
            if s.t[s.i] in ',;': s.i+=1
    dup=[]
def load(f):
    t=open(f,encoding='utf8').read();p=P(t);p.dup=[];p.i=t.index('return')+6
    r=p.val();return r,p.dup
