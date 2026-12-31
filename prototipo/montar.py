#!/usr/bin/env python3
"""Junta src/ em um HTML só. Uso: python3 prototipo/montar.py"""
import base64,json,pathlib
P=pathlib.Path(__file__).parent;S=P/'src'
f=''
for fam,arq,peso,est in [('Rakkas','rakkas-latin-400-normal',400,'normal')]+[('Alegreya Sans',f'alegreya-sans-latin-{w}-normal',w,'normal') for w in (400,500,700,800)]:
    b=base64.b64encode((S/'fontes'/(arq+'.woff2')).read_bytes()).decode()
    f+=f"@font-face{{font-family:'{fam}';font-weight:{peso};font-style:{est};font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
h=(S/'index.html').read_text()
js='\n'.join((S/x).read_text() for x in ['olho.js','livro.js','magias.js','dados.js','tipos.js','bichos.js','conta.js','masmorra.js','mesas.js','app.js','telas.js','mestre.js','monstros.js','gravuras.js','itens.js','nasce.js','campanhas.js','regras.js','compendio.js','cofre.js','exame.js','casca.js'] if (S/x).exists())
assert '</script' not in js
h=h.replace('/*FONTES*/',f).replace('/*CSS*/',(S/'estilo.css').read_text()).replace('/*GLSL*/',json.dumps((S/'olho.glsl').read_text(),ensure_ascii=False)).replace('/*JS*/',js)
(P/'central-prototipo.html').write_text(h);print(len(h)//1024,'KB')
