# Writes design/DIRECTIONS.html. Contrast ratios are computed here, never typed by hand.
import html, pathlib
def lum(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; v=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def cr(a,b):
    x,y=sorted((lum(a),lum(b)),reverse=True); return f"{(x+.05)/(y+.05):.1f}".replace('.',',')
D=[
 dict(id='a',scene='bench',name='Bancada',idea='Uma mudança é um feixe: divide-se em dois, é comparada e só então segue.',
  h='Nenhuma mudança entra sem passar pela bancada.', lead='O antigravity_world governa quatro repositórios. Cada hipótese é comparada com a base antes de chegar ao Core.',
  group='Etapas do fluxo', beats=[('Propor','Uma hipótese mensurável sai da camada 3rd-party com custo de contexto estimado.'),('Validar','O feixe se divide: a base H₀ e o candidato percorrem o mesmo ambiente isolado.'),('Compor','Só passa quem traz ganho líquido sem regressão e mantém always_on em até 22 KB.'),('Memória','Aprovado ou rejeitado, o resultado volta ao início com um gatilho de revisão por modelo.')],
  colors=[('Fundo','#0D2422'),('Mesa','#1B3A37'),('Texto','#EDF2E6'),('Apoio','#A9BFB5'),('Âmbar','#EBA63C'),('Metal','#5E7470')], fg='#EDF2E6',bg='#0D2422',on='#0D2422',ac='#EBA63C',
  type='Bricolage Grotesque nos títulos e no texto: traços irregulares, de peça usinada à mão.',
  src='Mesa óptica com furos roscados, cubo divisor de feixe, espelhos a 45°, íris mecânica, latão.',
  motion='Luz: o feixe percorre a mesa em velocidade constante, os espelhos desviam, a íris abre.',
  story=['Carga: o feixe acende e chega à lente (Propor).','Divisão em dois braços de comprimentos diferentes (Validar).','A íris abre quando os dois voltam a se encontrar (Compor).','O feixe contorna a mesa e retorna ao início (Memória).'],
  changed='Saíram o quase preto com neon e o grafo brilhante. Entraram verde petróleo, luz quente e um instrumento real.',
  risk='É a mais pesada para celulares simples e depende de bom acabamento da luz.',
  svg='<path d="M40 150H520M180 150V70H340V150M520 150V230H110V165" /><circle cx="110" cy="150" r="14"/><rect x="166" y="136" width="28" height="28"/><rect x="326" y="136" width="28" height="28"/><circle cx="430" cy="150" r="18"/>'),
 dict(id='b',scene='mobile',name='Contrapeso',idea='Quatro repositórios suspensos: cada um tem peso próprio, e o conjunto se equilibra.',
  h='Quatro repositórios. Um só equilíbrio.', lead='A governança sustenta o conjunto. O Core pende sozinho, e as outras peças se ligam a ele só por contrato.',
  group='Repositórios', beats=[('Conjunto','Camadas independentes: escolha um repositório e veja o conjunto responder.'),('Governança','antigravity_world reúne ADRs, matriz de paridade, fontes oficiais e o drift-check.'),('Core','O núcleo autônomo: Safety Gate, ceh_core.api v1.0, regras e 76 de 76 testes.'),('Enhancements','Camada 3rd-party opcional: dispatcher de hooks, economia de tokens e EXPERIENCE.md.'),('Benchmark','Laboratório privado: compara H₀ e candidato em um HOME virtualizado.')],
  colors=[('Fundo','#DCE5EA'),('Branco','#FFFFFF'),('Tinta','#13243B'),('Apoio','#42546A'),('Azul','#1D3FA6'),('Céu','#8FB3D1')], fg='#13243B',bg='#DCE5EA',on='#FFFFFF',ac='#1D3FA6',
  type='Young Serif nos títulos, encorpada e calma. Hanken Grotesk no texto, neutra e clara.',
  src='Móbile de chapa pintada, arame de aço, parede de galeria, luz lateral de janela.',
  motion='Massa: torção lenta e amortecida. O cursor é uma brisa, e o clique empurra a peça.',
  story=['Carga: as peças chegam girando e assentam.','Clique: a peça escolhida recebe um empurrão.','Os braços inclinam e o resto compensa.','A sombra na parede repete a estrutura.'],
  changed='Saíram o creme com serifa fina e a grade de cartões. Entraram cinza azulado, serifa pesada e sombra como imagem.',
  risk='É a mais silenciosa: explica melhor a estrutura que o fluxo.',
  svg='<path d="M300 10V60M150 110Q300 60 470 110M150 110V150M470 110V140M400 160Q470 120 540 160M400 160V190M540 160V210"/><ellipse cx="300" cy="52" rx="60" ry="14"/><circle cx="150" cy="200" r="50"/><ellipse cx="400" cy="218" rx="22" ry="30"/><circle cx="540" cy="232" r="22"/>'),
 dict(id='c',scene='gates',name='Elos',idea='Cada chamada de ferramenta é uma caixa na pista. Os elos abrem, barram ou reescrevem.',
  h='Toda chamada cruza quatro elos.', lead='O dispatcher do harness confere cada comando do agente antes de ele rodar. Alguns param no caminho.',
  group='Elos do dispatcher', beats=[('Pista','Ilustração do caminho de uma chamada pelo hooks_dispatcher.py.'),('Elo 1','CEH Safety Gate: o portão de segurança do Core avalia a chamada primeiro.'),('Elo 1.5','Container Guard: verificação embutida no próprio dispatcher.'),('Elo 2','Scoped Guard: o scoped_execution_guard.py confere o escopo da execução.'),('Elo 3','Advisory: permite e pode reescrever a chamada para gastar menos tokens.')],
  colors=[('Campo','#FFC21A'),('Tinta','#1C1238'),('Verde','#0B7A58'),('Rosa','#F58FB0'),('Azul','#3D6BE0'),('Branco','#FFFFFF')], fg='#1C1238',bg='#FFC21A',on='#FFFFFF',ac='#1C1238',
  type='Big Shoulders Display nos títulos, alta como placa de estação. Familjen Grotesk no texto.',
  src='Cartaz impresso em cor chapada, cancela de pedágio, pista sinalizada, blocos de madeira.',
  motion='Corte: velocidade constante, portas rápidas e quedas secas. Nada flutua.',
  story=['Carga: os quatro portais sobem em sequência.','A chamada se aproxima e a porta abre.','Chamada barrada: muda de cor e cai da pista.','No Elo 3, a chamada sai menor e verde.'],
  changed='Saíram o degradê e o ícone de cadeado. Entraram quatro portais com função real e cor chapada.',
  risk='É a mais ousada: pode parecer informal para quem busca sobriedade.',
  svg='<path d="M20 200H580M120 200V90H170V200M240 200V95H290V200M360 200V100H410V200M480 200V105H530V200"/><rect x="50" y="170" width="28" height="28"/><rect x="195" y="170" width="28" height="28"/><rect x="315" y="170" width="28" height="28"/><rect x="545" y="182" width="32" height="16"/>'),
]
e=html.escape
def sec(d):
    n=d['id'].upper()
    sw=''.join(f'<li><span class="sw" style="background:{c}"></span><b>{e(r)}</b> {c}</li>' for r,c in d['colors'])
    bt=''.join(f'<button type="button" data-beat="{e(t)}" aria-pressed="{"true" if i==0 else "false"}">{e(b)}</button>' for i,(b,t) in enumerate(d['beats']))
    ls=''.join(f'<li><b>{e(b)}.</b> {e(t)}</li>' for b,t in d['beats'])
    st=''.join(f'<li>{e(s)}</li>' for s in d['story'])
    return f'''
<section class="dir dir-{d['id']}" id="{d['id']}" data-scene="{d['scene']}" aria-labelledby="{d['id']}-t">
  <div class="opening">
    <svg class="still" viewBox="0 0 600 260" aria-hidden="true">{d['svg']}</svg>
    <canvas aria-hidden="true"></canvas>
    <div class="copy">
      <h2 class="display" data-display id="{d['id']}-t">{e(d['h'])}</h2>
      <p class="lead">{e(d['lead'])}</p>
    </div>
    <div class="panel">
      <div class="beats" role="group" aria-label="{e(d['group'])}">{bt}</div>
      <p class="note" data-note aria-live="polite">{e(d['beats'][0][1])}</p>
      <button type="button" class="pause" data-pause aria-pressed="false" hidden>Pausar movimento</button>
    </div>
  </div>
  <div class="board">
    <header><h3 class="heading">Direção {n}, {e(d['name'])}</h3><p>{e(d['idea'])}</p></header>
    <div><h4>Paleta</h4><ul class="pal">{sw}</ul><p class="small">Texto sobre fundo: {cr(d['fg'],d['bg'])}:1. Botão: {cr(d['on'],d['ac'])}:1.</p></div>
    <div><h4>Tipografia</h4><p class="spec" data-display>Ação, órgão, três, 21,9 KB</p><p>{e(d['type'])}</p></div>
    <div><h4>Componente</h4><form onsubmit="return false"><label for="{d['id']}-q">Buscar documento</label><input id="{d['id']}-q" placeholder="Ex.: ADR-002"><button class="cta" type="submit">Buscar</button></form></div>
    <div><h4>Movimento</h4><p>{e(d['motion'])}</p><ol>{st}</ol></div>
    <div><h4>De onde vem</h4><p>{e(d['src'])}</p><h4>O que mudou na revisão</h4><p>{e(d['changed'])}</p><h4>Risco</h4><p>{e(d['risk'])}</p></div>
    <div><h4>A cena em texto</h4><ul class="txt">{ls}</ul></div>
  </div>
</section>'''
out=f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Antigravity World: três direções</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="directions.css">
<script src="directions.js" defer></script>
</head>
<body>
<nav class="bar" aria-label="Direções"><h1>Antigravity World, três direções</h1><div>{''.join(f'<a href="#{d["id"]}">{d["id"].upper()} {d["name"]}</a>' for d in D)}</div></nav>
<main>{''.join(map(sec,D))}</main>
<footer class="foot"><p>Conteúdo do repositório antigravity_world, retrato de 1º de dezembro de 2026. As cenas são ilustrações, não dados ao vivo.</p></footer>
</body></html>'''
pathlib.Path(__file__).resolve().parents[1].joinpath('design/DIRECTIONS.html').write_text(out)
