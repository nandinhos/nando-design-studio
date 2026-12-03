# Writes design/system.html and refreshes the contrast table inside design/DESIGN.md. Ratios come from tokens.py.
import pathlib, re
from html import escape as e
from scene_html import opening
from tokens import RATIOS
root=pathlib.Path(__file__).resolve().parents[1]
n=lambda r:f'{r:.1f}'.replace('.',',')
STILL_HUB='<rect x="190" y="12" width="220" height="62" rx="8"/><path d="M300 74V150M300 112H90V150M300 112H510V150"/><rect x="20" y="150" width="140" height="62" rx="8"/><rect x="230" y="150" width="140" height="62" rx="8"/><rect x="440" y="150" width="140" height="62" rx="8"/>'
FILM=[('Hub','O Antigravity World reúne decisões, matriz de paridade e fontes oficiais.'),('Ecossistema','Três repositórios independentes: Core, Benchmark e Enhancements.'),('Governança','O hub define prioridades e ADRs, alinha candidatos e audita evidências.'),('Testabilidade','O Benchmark compara a base do Core com o candidato do Enhancements. Retrato de 01/12/2026.'),('Manutenção','Cada evolução parte do hub, e cada repositório continua autônomo.')]
FLOW=[('Fluxo inteiro','Um circuito: toda hipótese é comparada com a base, e o resultado volta como aprendizado.'),('Propor','Telemetria e release notes viram uma hipótese mensurável, com custo de contexto e plano de volta.'),('Validar','A base H₀ e o candidato rodam lado a lado em um HOME virtualizado.'),('Compor','Só passa quem traz ganho sem regressão e mantém always_on em até 22 KB. O que serve a todo projeto vai para o Core.'),('Memória','Aprovado ou rejeitado, o resultado entra no EXPERIENCE.md, e um novo modelo reabre a hipótese.')]

ROLES=[('Superfícies',['bg','surface','surface-raised','accent-subtle']),('Texto e bordas',['text','text-muted','border']),('Ação',['accent','accent-hover','on-accent','focus-ring']),('Estado',['success','warning','danger','info'])]
def roles():
    return ''.join(f'<h3>{g}</h3><ul class="roles">'+''.join(f'<li data-role><span class="chip" style="background:var(--color-{k})"></span><b>{k}</b><span class="small muted" data-value></span></li>' for k in ks)+'</ul>' for g,ks in ROLES)
def ramp(name,steps): return f'<div class="ramp" role="img" aria-label="Rampa {name}, de {steps[0]} a {steps[-1]}">'+''.join(f'<i style="background:var(--{name}-{s})"></i>' for s in steps)+f'</div><p class="small muted">{name}, {steps[0]} a {steps[-1]}</p>'
def scroll(label,table): return f'<div class="scroll" tabindex="0" role="region" aria-label="{label}">{table}</div>'
pairs=scroll('Contraste por par','<table class="table"><thead><tr><th scope="col">Par</th><th scope="col">Mínimo</th><th scope="col">Claro</th><th scope="col">Escuro</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{f} em {b}</th><td>{n(m)}:1</td><td>{n(l)}:1</td><td>{n(d)}:1</td></tr>' for f,b,m,l,d in RATIOS)+'</tbody></table>')

def states(cls,verb,loading):
    S=[('Padrão','',verb,''),('Cursor',' is-hover',verb,''),('Foco',' is-focus',verb,''),('Pressionado',' is-active',verb,''),('Indisponível','',verb,' disabled')]
    if loading: S.append(('Carregando','',f'<span class="swing" aria-hidden="true"></span>{loading}',' aria-busy="true"'))
    return '<div class="row states">'+''.join(f'<figure><button type="button" class="btn btn-{cls}{c}"{a}>{t}</button><figcaption class="small muted">{s}</figcaption></figure>' for s,c,t,a in S)+'</div>'
def tabs():
    T=[('gov','Governança','Decide o que é contrato: ADRs, matriz de paridade e drift-check.'),('core','Core','Roda sozinho. Nada acima dele é obrigatório.'),('enh','Enhancements','Soma funções por contrato e pode ser removida sem quebrar o Core.')]
    return '<div class="tabs" role="tablist" aria-label="Repositórios">'+''.join(f'<button type="button" role="tab" id="t-{i}" aria-controls="p-{i}" aria-selected="{"true" if k==0 else "false"}" tabindex="{0 if k==0 else -1}">{a}</button>' for k,(i,a,_) in enumerate(T))+'</div>'+''.join(f'<p class="tabpanel" role="tabpanel" id="p-{i}" aria-labelledby="t-{i}"{"" if k==0 else " hidden"}>{t}</p>' for k,(i,_,t) in enumerate(T))

# Do / don't drawings. "Don't" uses the neutral ink only, except where color is the mistake.
P=lambda b:f'<svg viewBox="0 0 240 130" aria-hidden="true">{b}</svg>'
PLATE='fill="var(--scene-plate-1)"'; SKY='fill="var(--scene-plate-4)"'; WIRE='fill="none" stroke="var(--scene-wire)" stroke-width="2"'; INK='fill="var(--color-text-muted)"'
DO=[
 ('Equilibre por peso',P(f'<path d="M120 0V24M50 34Q120 14 200 34M50 34V54M200 34V48" {WIRE}/><circle cx="50" cy="84" r="30" {PLATE}/><circle cx="200" cy="62" r="14" {SKY}/>'),'Uma peça grande perto, uma pequena longe.',
  P(''.join(f'<rect x="{20+i*70}" y="30" width="60" height="70" rx="6" {INK}/>' for i in range(3))),'Três cartões iguais em fila.'),
 ('Uma só janela de luz',P(f'<ellipse cx="136" cy="78" rx="44" ry="34" fill="var(--scene-shadow)" opacity=".25"/><ellipse cx="116" cy="60" rx="44" ry="34" {PLATE}/>'),'A sombra cai sempre para a direita e para baixo.',
  P(f'<ellipse cx="120" cy="64" rx="66" ry="54" {PLATE} opacity=".2"/><ellipse cx="120" cy="64" rx="55" ry="44" {PLATE} opacity=".35"/><ellipse cx="120" cy="64" rx="44" ry="34" {PLATE}/>'),'Brilho em volta da peça.'),
 ('Azul é ação',P(f'<rect x="20" y="30" width="200" height="10" rx="5" {INK}/><rect x="20" y="52" width="150" height="10" rx="5" {INK}/><rect x="20" y="82" width="90" height="30" rx="15" fill="var(--color-accent)"/>'),'Um botão azul por seção.',
  P('<rect x="20" y="50" width="60" height="30" rx="15" fill="var(--color-accent)"/><rect x="90" y="50" width="60" height="30" rx="15" fill="var(--color-danger)"/><rect x="160" y="50" width="60" height="30" rx="15" fill="var(--color-success)"/>'),'Cada botão com uma cor.'),
 ('Forma e palavra dizem o estado','<div class="stack"><span class="mark mark-observed">Observado</span><span class="mark mark-unknown">Desconhecido</span></div>','Cheio é visto, vazado é não sabido.',
  P('<circle cx="80" cy="65" r="12" fill="var(--color-success)"/><circle cx="120" cy="65" r="12" fill="var(--color-warning)"/><circle cx="160" cy="65" r="12" fill="var(--color-danger)"/>'),'Só a cor, sem texto.'),
 ('A serifa fica nos títulos','<div class="stack"><span class="heading">Um só equilíbrio</span><span>Buscar documento</span></div>','Young Serif no título, Hanken Grotesk no resto.',
  '<div class="stack wrong-serif"><span>Buscar documento</span><span>Nome, data, resultado</span></div>','Serifa em rótulos e tabelas.'),
 ('Partículas que respondem',P(''.join(f'<path d="M120 {65-r}v-7" transform="rotate({a+r} 120 65)" stroke="var(--scene-dot-1)" stroke-width="3" stroke-linecap="round"/>' for r in (28,44) for a in range(0,360,30))),'Um anel de traços aponta para o foco da cena.',
  P(''.join(f'<circle cx="{x}" cy="{y}" r="{r}" {INK}/>' for x,y,r in ((30,40,5),(70,90,8),(110,30,4),(140,80,6),(180,40,9),(210,100,5),(90,60,3),(160,110,4)))),'Pontos soltos, sem foco, sobre o texto.'),
]
pairsdd=''.join(f'<li><h3>{e(t)}</h3><figure><div class="stage">{a}</div><figcaption><b>Faça.</b> {e(at)}</figcaption></figure><figure class="dont"><div class="stage">{b}</div><figcaption><b>Evite.</b> {e(bt)}</figcaption></figure></li>' for t,a,at,b,bt in DO)

VOICE=[('Comece pelo efeito','Instale só o Core e ele já funciona.','Arquitetura modular desacoplada.'),('Número com data','76 de 76 testes em 01/12/2026.','Altamente testado.'),('Diga o que não se sabe','APP Desktop 2.0: desconhecido, sem teste.','Compatível com tudo.'),('Verbo no botão','Comparar com a base','Enviar'),('Um nome por coisa','Candidato, do começo ao fim.','Candidato, proposta e variante no mesmo texto.')]
voice=scroll('Regras de voz','<table class="table"><thead><tr><th scope="col">Regra</th><th scope="col">Faça</th><th scope="col">Evite</th></tr></thead><tbody>'+''.join(f'<tr><th scope="row">{e(a)}</th><td>{e(b)}</td><td class="muted">{e(c)}</td></tr>' for a,b,c in VOICE)+'</tbody></table>')

DATA=[('Backlog do hub','11 de 11','observed','Observado'),('Drift-check','6 de 6','observed','Observado'),('always_on','21,9 de 22 KB','observed','Observado'),('Testes do Core','76 de 76','observed','Observado'),('APP Desktop 2.0','sem teste','unknown','Desconhecido')]
data=scroll('Verificações do harness','<table class="table"><caption class="small muted">Retrato de 01/12/2026</caption><thead><tr><th scope="col">Verificação</th><th scope="col">Resultado</th><th scope="col">Evidência</th></tr></thead><tbody>'+''.join(f'<tr{" class=is-selected" if i==2 else ""}><th scope="row">{a}</th><td>{b}</td><td><span class="mark mark-{c}">{d}</span></td></tr>' for i,(a,b,c,d) in enumerate(DATA))+'</tbody></table>')
TYPE=[('display','Ação, órgão, três','Young Serif, 40 a 92 px, altura 1,06'),('heading','Cada peça tem peso próprio','Young Serif, 28 a 40 px, altura 1,18'),('body','A governança sustenta o conjunto. À vista: 21,9 de 22 KB.','Hanken Grotesk, 17 px, altura 1,55'),('small','Retrato de 01/12/2026. Câmbio, pêssego, útil.','Hanken Grotesk, 14 px')]
types=''.join(f'<div class="spec"><span class="small muted"><b>{k}</b><br>{d}</span><p class="{k if k!="body" else ""}" {"data-display" if k=="display" else ""}>{t}</p></div>' for k,t,d in TYPE)
space=''.join(f'<div class="spec"><span class="small muted">space-{i}, {px} px</span><i class="bar" style="width:var(--space-{i})"></i></div>' for i,px in enumerate((4,8,12,16,24,32,48,64,96,128),1))
shape=''.join(f'<div class="box small" style="border-radius:var(--radius-{r});border:var(--border-thin) solid var(--color-border)">radius-{r}<br>{u}</div>' for r,u in (('sm','campos'),('md','placas'),('lg','janelas'),('full','botões')))+''.join(f'<div class="box small" style="box-shadow:var(--shadow-{s});border-radius:var(--radius-md)">shadow-{s}<br>{u}</div>' for s,u in (('raised','placa'),('overlay','aviso'),('modal','janela')))
PRINC=['O hub fica no topo: a hierarquia se lê de cima para baixo.','Equilíbrio sem simetria: o grande fica perto e o pequeno, longe.','Uma única luz, do alto à esquerda.','Azul é ação. O resto é parede, tinta e céu.','O desconhecido aparece e tem forma própria.','Uma cena por tela, e só se ela explicar algo. Processo vira fluxograma.','Massa antes de velocidade: começa devagar e assenta devagar.','Vidro só na cena 3D, com algo real atrás dele. Painéis e formulários são opacos.']

def sec(id,title,body,intro=''):
    return f'<section class="sec" id="{id}" aria-labelledby="h-{id}"><header><h2 class="heading" id="h-{id}">{title}</h2>{f"<p>{intro}</p>" if intro else ""}</header><div class="body">{body}</div></section>'
NAV=[('cor','Cor'),('tipografia','Tipografia'),('componentes','Componentes'),('padroes','Padrões'),('voz','Voz')]
links=lambda cur=None:''.join(f'<li><a href="#{i}"{" aria-current=true" if i==cur else ""}>{t}</a></li>' for i,t in NAV)

comp=f'''
<h3>Botão principal</h3>{states('primary','Comparar com a base','Comparando')}
<h3>Botão secundário</h3>{states('secondary','Ver contrato','Abrindo')}
<h3>Botão discreto</h3>{states('quiet','Limpar filtros','')}
<h3>Campos</h3>
<div class="fields">
  <div class="field"><label for="f1">Buscar documento</label><input id="f1" placeholder="Ex.: ADR-002"></div>
  <div class="field"><label for="f2">Com foco</label><input id="f2" class="is-focus" value="Matriz de paridade"></div>
  <div class="field"><label for="f3">Custo de contexto, em KB</label><input id="f3" value="23,4" aria-invalid="true" aria-describedby="f3e"><span class="error" id="f3e">Passa do limite de 22 KB. Reduza a regra ou mova parte dela para uma skill.</span></div>
  <div class="field"><label for="f4">Indisponível</label><input id="f4" value="Definido pelo Core" disabled></div>
  <div class="field"><label for="f5">Repositório</label><select id="f5"><option>Core</option><option>Enhancements</option><option>Benchmark</option></select></div>
</div>
<h3>Escolhas</h3>
<div class="row"><label class="check"><input type="checkbox" checked> Incluir rejeitados</label><label class="check"><input type="checkbox" disabled> Sem permissão</label><label class="check"><input type="radio" name="r" checked> Base H₀</label><label class="check"><input type="radio" name="r"> Candidato</label><label class="switch"><input type="checkbox" role="switch" checked><i aria-hidden="true"></i>Avisar em regressão</label><label class="switch"><input type="checkbox" role="switch"><i aria-hidden="true"></i>Repetir à noite</label></div>
<div class="row"><fieldset class="seg" aria-label="Visão"><label><input type="radio" name="v" checked><span>Estrutura</span></label><label><input type="radio" name="v"><span>Fluxo</span></label><label><input type="radio" name="v"><span>Elos</span></label></fieldset></div>
<h3>Abas</h3>{tabs()}
<h3>Link</h3><p>Leia a <a class="link" href="#voz">regra de voz</a> antes de escrever. Com o cursor: <a class="link is-hover" href="#voz">regra de voz</a>.</p>
<h3>Navegação</h3>
<nav class="nav" aria-label="Exemplo, larga"><b>Antigravity World</b><ul>{links('componentes')}</ul></nav>
<nav class="nav nav-small" aria-label="Exemplo, recolhida"><b>Antigravity World</b><button type="button" class="btn btn-secondary" data-menu aria-expanded="false" aria-controls="menu">Menu</button><ul id="menu" hidden>{links('componentes')}</ul></nav>
<h3>Placa e marcas de evidência</h3>
<div class="plates"><article class="plate"><h4>Safety Gate</h4><p>Avalia cada chamada antes de ela rodar.</p><span class="mark mark-observed">Observado</span></article><article class="plate"><h4>APP Desktop 2.0</h4><p>Ninguém mediu ainda.</p><span class="mark mark-unknown">Desconhecido</span></article><article class="plate"><h4>Exemplo de regressão</h4><p>O candidato perdeu para a base.</p><span class="mark mark-fail">Falhou</span></article></div>
<h3>Alertas</h3>
<div class="stack"><div class="alert"><b>Retrato datado</b>Os números são de 01/12/2026.</div><div class="alert alert-success"><b>Candidato aprovado</b>Ganho líquido, sem regressão.</div><div class="alert alert-warning"><b>Perto do limite</b>always_on usa 21,9 de 22 KB.</div><div class="alert alert-danger"><b>Comparação interrompida</b>O ambiente isolado não abriu. Feche a execução anterior e tente de novo.</div></div>
<h3>Aviso rápido e janela</h3>
<div class="row"><button type="button" class="btn btn-secondary" data-toast="Resultado registrado na memória.">Registrar resultado</button><button type="button" class="btn btn-secondary" data-open>Descartar candidato</button></div>
<h3>Vazio e carregando</h3>
<div class="plates two"><div class="empty"><h4>Nenhum candidato em comparação</h4><p>Proponha uma hipótese para comparar com a base.</p><button type="button" class="btn btn-primary">Propor hipótese</button></div><div class="plate" role="status" aria-label="Carregando registros"><i class="skeleton" style="width:55%"></i><i class="skeleton"></i><i class="skeleton" style="width:80%"></i></div></div>
'''
patterns=f'''
<h3>Abertura</h3><p>Título à esquerda, cena à direita e etapas embaixo. As duas cenas desta página são a referência. No celular, a cena fica entre o título e as etapas.</p>
<h3>Visão de dados</h3>{data}
<h3>Formulário</h3>
<form class="plate form" data-demo><div class="field"><label for="g1">Hipótese</label><input id="g1" aria-describedby="g1h"><span class="small muted" id="g1h">Uma frase que possa ser medida.</span></div><div class="field"><label for="g2">Repositório de origem</label><select id="g2"><option>Enhancements</option><option>Core</option></select></div><label class="check"><input type="checkbox"> Rodar no ambiente isolado</label><div><button class="btn btn-primary" type="submit">Propor hipótese</button></div></form>
'''
motion='''<p>Nível imersivo. O filme conta a hierarquia, o fluxograma conta o processo, e as partículas apontam para o foco dos dois.</p>
<dl class="dl"><div><dt>Filme</dt><dd>29 segundos em cinco capítulos: hub, ecossistema, governança, testabilidade e manutenção. Repete e tem pausa.</dd></div><div><dt>Clique no capítulo</dt><dd>Uma transição curta leva o filme até o capítulo.</dd></div><div><dt>Percurso</dt><dd>Candidatos andam pelos caminhos, param em cada etapa e tomam uma saída nas decisões.</dd></div><div><dt>Troca de etapa</dt><dd>O marcador do menu desliza, a câmera viaja pelo mapa, o caminho se desenha e as partículas seguem o vento.</dd></div><div><dt>Repouso</dt><dd>Os núcleos giram devagar, e o anel de partículas respira. O botão de pausa está sempre visível.</dd></div></dl>
<dl class="dl"><div><dt>fast, base, slow</dt><dd>140, 220 e 360 ms: cor, troca de estado e avisos.</dd></div><div><dt>entrance, scene</dt><dd>700 e 900 ms: entrada do canvas e da cena.</dd></div><div><dt>move</dt><dd>520 ms, com leve sobra no fim: marcador de menus.</dd></div><div><dt>Movimento reduzido</dt><dd>A cena vira um quadro parado e composto. Durações em zero.</dd></div><div><dt>Sem WebGL</dt><dd>O desenho em SVG ocupa o lugar da cena, e as etapas somem.</dd></div></dl>'''
out=f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design system do Antigravity World</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="system.css"><link rel="stylesheet" href="system-page.css">
<script src="system.js" defer></script>
</head>
<body>
<header class="top"><a class="brand" href="#abertura">Antigravity World</a><nav aria-label="Seções"><ul>{links()}</ul></nav>
<fieldset class="seg" aria-label="Tema"><label><input type="radio" name="theme" value="light"><span>Claro</span></label><label><input type="radio" name="theme" value="dark"><span>Escuro</span></label></fieldset></header>
<main>
<section id="abertura" data-scene="film" aria-labelledby="abertura-t">
{opening('abertura',STILL_HUB,'Um hub. Três repositórios.','O Antigravity World mantém o ecossistema com governança e testes, e cada repositório segue autônomo.','Capítulos do filme',FILM,'h1',stage='<video muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1" width="1440" height="1264"></video>')}
<ol class="flow-text">{''.join(f'<li><b>{a}.</b> {t}</li>' for a,t in FILM)}</ol>
</section>
{sec('principios','Princípios','<ul class="princ">'+''.join(f'<li>{p}</li>' for p in PRINC)+'</ul>','O sistema une vidro de laboratório, luz de janela, parede clara e traços em suspensão.')}
{sec('cor','Cor',roles()+'<h3>Rampas</h3>'+ramp('neutral',['0','50','100','200','300','400','500','600','700','800','850','900','1000'])+ramp('accent',['100','300','500','700','900'])+ramp('sky',['100','300','700'])+'<details><summary>Contraste de todos os pares, claro e escuro</summary>'+pairs+'</details>','Troque o tema no topo: no escuro, a galeria é vista à noite e as placas ficam mais claras.')}
{sec('tipografia','Tipografia',types,'Duas famílias, locais e sem CDN. Números sempre tabulares em tabelas.')}
{sec('espaco','Espaço, forma e luz',space+'<div class="row shapes">'+shape+'</div>','Texto sempre à esquerda. Controles redondos, painéis quase retos.')}
<section id="fluxo" data-scene="flow" aria-labelledby="fluxo-t">
{opening('fluxo','','Nada entra sem prova.','O círculo é um candidato, e o quadrado é a base H₀. Siga os dois pelo caminho.','Etapas do fluxo',FLOW)}
<ol class="flow-text">{''.join(f'<li><b>{a}.</b> {t}</li>' for a,t in FLOW[1:])}</ol>
</section>
{sec('movimento','Movimento',motion)}
{sec('componentes','Componentes',comp,'Todos os estados, com os tokens do sistema.')}
{sec('padroes','Padrões',patterns)}
{sec('voz','Voz',voice+'<h3>Verbos dos botões</h3><p>Propor, comparar, registrar, descartar, ver, copiar, buscar.</p><h3>Modelo de erro</h3><p>O que aconteceu. O que fazer. “O ambiente isolado não abriu. Feche a execução anterior e tente de novo.”</p><h3>Modelo de vazio</h3><p>O que falta e um botão para começar. “Nenhum candidato em comparação. Proponha uma hipótese para comparar com a base.”</p>','Precisa, confiante e física. Sem ficção científica.')}
{sec('identidade','Faça e evite','<ul class="dd">'+pairsdd+'</ul>')}
</main>
<footer class="foot"><p>Conteúdo do repositório antigravity_world, retrato de 01/12/2026. As cenas são ilustrações, não dados ao vivo.</p></footer>
<dialog class="modal" id="modal" aria-labelledby="m-t"><form method="dialog"><h2 class="heading" id="m-t">Descartar este candidato?</h2><p>O resultado continua na memória, com o motivo da rejeição.</p><div class="row"><button class="btn btn-primary" value="ok">Descartar candidato</button><button class="btn btn-secondary" value="no">Manter candidato</button></div></form></dialog>
<div class="toast" id="toast" role="status"></div>
</body></html>'''
(root/'design/system.html').write_text(out)
md=root/'design/DESIGN.md'
if md.exists():
    t='| Par | Mínimo | Claro | Escuro |\n|---|---|---|---|\n'+'\n'.join(f'| `{f}` em `{b}` | {n(m)}:1 | {n(l)}:1 | {n(d)}:1 |' for f,b,m,l,d in RATIOS)+'\n'
    md.write_text(re.sub(r'(<!-- contraste -->\n).*?(<!-- /contraste -->)',lambda x:x[1]+t+x[2],md.read_text(),flags=re.S))
