#!/usr/bin/env python3
"""Refaz no index.html a lista de nomes que o visual novo enxerga (window.CENTRAL). Uso: python3 novo/ponte.py
Procura C.nome nos arquivos de novo/ e escreve um 'get nome' para cada um. Não toca em mais nada do site."""
import pathlib,re
P=pathlib.Path(__file__).parent;I=P.parent/'index.html'
js='\n'.join(f.read_text(encoding='utf8') for f in [*sorted(P.glob('*.js')),*sorted((P/'telas').glob('*.js'))])
PODE={'mpDesenha','mpAcha','FA','FAi','volta','aviso','W','cMg'}  # os poucos que o visual novo também escreve: só estado de tela
nomes=sorted(set(re.findall(r'(?<![\w.$])C\.([A-Za-z_$][\w$]*)',js))-{'usa'})
poe=sorted(n for n in PODE if re.search(r'(?<![\w.$])C\.'+n+r'=(?!=)',js))
s=I.read_text(encoding='utf8');a='/*PONTE*/';b='/*FIM DA PONTE*/'
i=s.index(a)+len(a);j=s.index(b)
for n in nomes:
    if not re.search(r'(?<![\w$.])'+re.escape(n)+r'(?![\w$])',s[:i]):print('AVISO: não achei',n)
s=s[:i]+','.join(f'get {n}(){{return {n}}}' for n in nomes)+''.join(f',set {n}(x){{{n}=x}}' for n in poe)+s[j:]
I.write_text(s,encoding='utf8');print(len(nomes),'nomes;',poe)
