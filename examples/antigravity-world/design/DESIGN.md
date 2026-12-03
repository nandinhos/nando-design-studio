# Contrapeso, design system do Antigravity World

Prévia com todos os estados: [`system.html`](system.html), servida por HTTP. Tokens: [`tokens.css`](tokens.css), gerado por
`src/tokens.py`. Componentes: [`system.css`](system.css). Este arquivo guarda as decisões. Se um valor daqui divergir do CSS,
vale o CSS.

## 1. Ideia

Apresentação do hub `antigravity_world` para pessoas desenvolvedoras: quatro repositórios independentes e o fluxo Propor,
Validar, Compor e Memória. Briefing completo em [`BRIEF.md`](BRIEF.md).

**A ideia:** um hub no topo e três repositórios independentes, mantidos com governança e testes. "Contrapeso" ficou como nome interno do
sistema. O móbile que deu origem ao nome foi trocado a pedido do usuário e continua só na direção B do `DIRECTIONS.html`.

**De onde vem:** vidro de laboratório, luz lateral de janela, parede clara, traços em suspensão.

**Assinatura:** placas de vidro 3D com um núcleo luminoso dentro, ligadas ao hub. O **filme** conta a hierarquia, o **fluxograma vivo** conta
o processo, e um campo de partículas liga os dois.

**Princípios**
1. O hub fica no topo: a hierarquia se lê de cima para baixo.
2. Equilíbrio sem simetria: o grande fica perto e o pequeno, longe.
3. Uma única luz, do alto à esquerda. Toda sombra cai para a direita e para baixo.
4. Azul é ação. O resto é parede, tinta e céu.
5. O desconhecido aparece e tem forma própria.
6. Uma cena por tela, e só se ela explicar algo. Processo vira fluxograma.
7. Massa antes de velocidade: começa devagar e assenta devagar.
8. Vidro só na cena 3D, com algo real atrás dele. Painéis e formulários são opacos.

## 2. Cor

Componentes usam só os papéis `--color-*`, nunca as rampas. No escuro, a galeria é vista à noite: superfícies e placas clareiam,
e a sombra fica mais funda. As cores da cena (`--scene-*`) também vêm do CSS e trocam com o tema.

A tabela é gerada por `npm run build`, que falha se um par ficar abaixo do mínimo.

<!-- contraste -->
| Par | Mínimo | Claro | Escuro |
|---|---|---|---|
| `text` em `bg` | 4,5:1 | 12,2:1 | 14,7:1 |
| `text` em `surface` | 4,5:1 | 11,0:1 | 13,1:1 |
| `text` em `surface-raised` | 4,5:1 | 15,6:1 | 11,5:1 |
| `text-muted` em `bg` | 4,5:1 | 6,1:1 | 9,2:1 |
| `text-muted` em `surface` | 4,5:1 | 5,4:1 | 8,2:1 |
| `text-muted` em `surface-raised` | 4,5:1 | 7,8:1 | 7,2:1 |
| `accent` em `bg` | 4,5:1 | 7,1:1 | 8,6:1 |
| `accent` em `surface` | 4,5:1 | 6,4:1 | 7,7:1 |
| `accent` em `surface-raised` | 4,5:1 | 9,1:1 | 6,7:1 |
| `success` em `bg` | 4,5:1 | 6,2:1 | 9,1:1 |
| `success` em `surface` | 4,5:1 | 5,6:1 | 8,2:1 |
| `success` em `surface-raised` | 4,5:1 | 8,0:1 | 7,1:1 |
| `warning` em `bg` | 4,5:1 | 6,3:1 | 9,3:1 |
| `warning` em `surface` | 4,5:1 | 5,6:1 | 8,3:1 |
| `warning` em `surface-raised` | 4,5:1 | 8,1:1 | 7,2:1 |
| `danger` em `bg` | 4,5:1 | 5,9:1 | 8,6:1 |
| `danger` em `surface` | 4,5:1 | 5,3:1 | 7,7:1 |
| `danger` em `surface-raised` | 4,5:1 | 7,6:1 | 6,7:1 |
| `info` em `bg` | 4,5:1 | 6,5:1 | 9,2:1 |
| `info` em `surface` | 4,5:1 | 5,8:1 | 8,2:1 |
| `info` em `surface-raised` | 4,5:1 | 8,3:1 | 7,1:1 |
| `success` em `success-subtle` | 4,5:1 | 6,0:1 | 6,5:1 |
| `text` em `success-subtle` | 4,5:1 | 11,8:1 | 10,5:1 |
| `warning` em `warning-subtle` | 4,5:1 | 6,2:1 | 6,7:1 |
| `text` em `warning-subtle` | 4,5:1 | 12,1:1 | 10,7:1 |
| `danger` em `danger-subtle` | 4,5:1 | 5,5:1 | 6,8:1 |
| `text` em `danger-subtle` | 4,5:1 | 11,4:1 | 11,6:1 |
| `info` em `info-subtle` | 4,5:1 | 6,2:1 | 6,3:1 |
| `text` em `info-subtle` | 4,5:1 | 11,6:1 | 10,1:1 |
| `on-accent` em `accent` | 4,5:1 | 9,1:1 | 8,6:1 |
| `on-accent` em `accent-hover` | 4,5:1 | 12,0:1 | 11,3:1 |
| `text` em `accent-subtle` | 4,5:1 | 10,8:1 | 9,0:1 |
| `success` em `accent-subtle` | 4,5:1 | 5,5:1 | 5,6:1 |
| `warning` em `accent-subtle` | 4,5:1 | 5,6:1 | 5,6:1 |
| `danger` em `accent-subtle` | 4,5:1 | 5,2:1 | 5,2:1 |
| `bg` em `text` | 4,5:1 | 12,2:1 | 14,7:1 |
| `border` em `bg` | 3,0:1 | 4,4:1 | 5,2:1 |
| `border` em `surface` | 3,0:1 | 3,9:1 | 4,6:1 |
| `border` em `surface-raised` | 3,0:1 | 5,6:1 | 4,1:1 |
| `focus-ring` em `bg` | 3,0:1 | 7,1:1 | 8,6:1 |
| `focus-ring` em `surface` | 3,0:1 | 6,4:1 | 7,7:1 |
| `focus-ring` em `surface-raised` | 3,0:1 | 9,1:1 | 6,7:1 |
<!-- /contraste -->

## 3. Tipografia

| Papel | Família | Tamanho | Altura |
|---|---|---|---|
| `display` | Young Serif | 40 a 92 px | 1,06 |
| `heading` | Young Serif | 28 a 40 px | 1,18 |
| `body` | Hanken Grotesk | 17 px | 1,55 |
| `small` | Hanken Grotesk | 14 px | 1,55 |

Fontes locais em `fonts/`, com `font-display: swap`. Young Serif só em títulos e na marca. Rótulos e títulos de placa usam `body` com peso
600 ou 700. Números tabulares nas tabelas. Medida de 62 caracteres.

## 4. Espaço e layout

Escala de 4 a 128 px (`--space-1` a `--space-10`). Texto sempre à esquerda. Seções com título fixo à esquerda e conteúdo à direita a
partir de 1024 px. Cenas ocupam a largura toda.

## 5. Forma e profundidade

Controles redondos (`full`), campos `sm`, placas `md`, janelas `lg`. Três sombras com o mesmo ângulo: placa, aviso e janela.

## 6. Movimento

Nível **imersivo**.

| Cena | O que se move | Ao trocar de etapa |
|---|---|---|
| Filme | Partículas montam o hub e os repositórios, a governança desce e a evidência sobe | Uma transição curta esconde o salto até o capítulo |
| Fluxograma | Candidatos percorrem os caminhos, param nas etapas e tomam uma saída nas decisões | A câmera viaja pelo mapa, e o caminho já percorrido se desenha |
| Partículas | Um anel de traços respira e aponta para o cursor ou para o foco da cena | O vento da câmera estica e arrasta os traços |
| Menus | Um marcador desliza entre as opções (`src/glide.js`) | O texto novo entra pelo lado de onde veio |

As partículas foram pedidas pelo usuário, inspiradas no site do Google Antigravity. O comportamento é parecido, mas o código e as cores são
próprios (`--scene-dot-*`). Elas somem perto de título, texto e menu, para não atrapalhar a leitura.

**Filme** (vídeo em `design/film/`, 29 s, 60 fps, repete):

| Capítulo | O que se vê |
|---|---|
| Hub | Partículas montam a placa do Antigravity World |
| Ecossistema | As ligações crescem, e surgem Core, Benchmark e Enhancements |
| Governança | Prioridades e ADRs, evidências e candidatos descem do hub |
| Testabilidade | O quadrado (base) e o círculo (candidato) entram no Benchmark, e o resultado sobe |
| Manutenção | O hub envia sinais a todos, e o filme se desfaz em partículas |

O filme é **pré-renderizado**: o vidro ao vivo rodava a 3 fps no teste por software. `src/film.js` só desenha os quadros, `npm run film` grava um
MP4 por tema e formato (largo e celular), e `src/player.js` cuida de capítulos, legenda e pausa. As partículas do filme não seguem o cursor. O vidro usa transmissão física:
refrata as partículas e os núcleos. Cores em `--glass-*`. Os textos ficam em um plano sem luz, longe do núcleo, para não perder contraste.

- **Interface:** 140, 220 e 360 ms. Entrada do canvas: 700 ms. Curva `--ease-out`.
- **Menus:** 520 ms com `--ease-move`.
- **Movimento reduzido:** um quadro parado e composto por etapa, sem botão de pausa, durações em zero.
- **Sem o vídeo:** fica a imagem de capa, e os capítulos trocam só a legenda.
- **Sem WebGL (cenas 3D):** o desenho em SVG ocupa o lugar da cena, e as etapas somem. O conteúdo delas precisa existir em texto na página final.
- **Pausa:** sempre visível enquanto a cena se move.
- **Desempenho:** a cena e o vídeo só rodam visíveis; a cena reduz a resolução se os quadros atrasarem. Fluidez em placa de vídeo real não foi medida.

## 7. Componentes

| Componente | Classe | Regra |
|---|---|---|
| Botão | `.btn .btn-primary`, `-secondary`, `-quiet` | Um principal por seção. Pressionado cede 1,5 grau |
| Carregando | `.swing` dentro do botão, com `aria-busy` | Um pêndulo. O texto vira gerúndio |
| Campo e seleção | `.field` | Rótulo visível. Erro com `aria-invalid` e `.error` ligado por `aria-describedby` |
| Escolha | `.check`, `.switch`, `.seg` | Chave para ligar na hora, caixa para enviar depois |
| Abas | `.tabs` | Setas do teclado trocam a aba |
| Navegação | `.nav`, `.nav-small` | Recolhe com botão "Menu" |
| Placa | `.plate` | Objetos comparáveis. Nunca placa dentro de placa |
| Marca de evidência | `.mark-observed`, `-unknown`, `-fail` | Cheia, vazada ou losango, sempre com a palavra |
| Tabela | `.table` dentro de `.scroll` | `.scroll` recebe foco e nome |
| Alerta, aviso, janela | `.alert`, `.toast`, `.modal` | A janela diz o objeto e a consequência |
| Vazio, esqueleto | `.empty`, `.skeleton` | Vazio tem um botão para começar |

```html
<div class="field">
  <label for="kb">Custo de contexto, em KB</label>
  <input id="kb" value="23,4" aria-invalid="true" aria-describedby="kb-erro">
  <span class="error" id="kb-erro">Passa do limite de 22 KB. Reduza a regra ou mova parte dela para uma skill.</span>
</div>

<span class="mark mark-unknown">Desconhecido</span>
```

## 8. Padrões

**Abertura com cena:** título à esquerda, cena nos 60% da direita, etapas embaixo. No fluxograma, o título fica em cima e o mapa ocupa a largura toda. Abaixo de 900 px, a cena fica entre o texto e as
etapas. A marcação vem de `src/scene_html.py`. Cada botão `[data-beat]` corresponde a uma vista da cena.

```html
<section data-scene="flow" aria-labelledby="fluxo-t">
  <div class="opening">
    <svg class="still" aria-hidden="true">…</svg>
    <canvas aria-hidden="true"></canvas>
    <div class="copy">…</div>
    <div class="panel">…</div>
  </div>
</section>
```

**Fluxograma:** os dados ficam em `src/flow-data.js` (nós, caminhos, etapas e rotas, com uma posição larga e uma estreita) e o motor em
`src/flow.js`. Retângulo é etapa, losango é decisão, moldura tracejada é ambiente isolado. Círculo é candidato e quadrado é a base H₀.
Verde é promovido, vermelho é rejeitado, e a palavra "sim" ou "não" está sempre no caminho. Em zoom pequeno, o texto dos nós dá lugar ao nome
das etapas. O mesmo conteúdo existe em lista para leitores de tela e para quando não há JavaScript.

**Visão de dados:** tabela com legenda datada, resultado em número e marca de evidência na última coluna. O que não foi medido
continua na lista.

**Formulário:** uma coluna dentro de uma placa, até 32 rem, ajuda abaixo do campo e um botão com o verbo da ação.

## 9. Voz

Precisa, confiante e física. Sem ficção científica.

| Regra | Faça | Evite |
|---|---|---|
| Comece pelo efeito | Instale só o Core e ele já funciona. | Arquitetura modular desacoplada. |
| Número com data | 76 de 76 testes em 01/12/2026. | Altamente testado. |
| Diga o que não se sabe | APP Desktop 2.0: desconhecido, sem teste. | Compatível com tudo. |
| Verbo no botão | Comparar com a base | Enviar |
| Um nome por coisa | Candidato, do começo ao fim. | Candidato, proposta e variante no mesmo texto. |

- **Verbos:** propor, comparar, registrar, descartar, ver, copiar, buscar.
- **Erro:** o que aconteceu, depois o que fazer. "O ambiente isolado não abriu. Feche a execução anterior e tente de novo."
- **Vazio:** o que falta e um botão. "Nenhum candidato em comparação. Proponha uma hipótese para comparar com a base."

## 10. Faça e evite

| Faça | Evite |
|---|---|
| Uma peça grande perto e uma pequena longe | Três cartões iguais em fila |
| Sombra para a direita e para baixo | Brilho em volta da peça |
| Um botão azul por seção | Cada botão com uma cor |
| Forma e palavra no estado | Só a cor |
| Young Serif nos títulos | Serifa em rótulos e tabelas |
| Partículas em anel, apontadas para o foco | Pontos soltos, sem foco, sobre o texto |
