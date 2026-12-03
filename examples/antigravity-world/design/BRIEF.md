# Design brief: Antigravity World

_Escrito em 2026-12-02. Os campos marcados (assumido) foram inferidos e não confirmados._

## Subject
Apresentação do `antigravity_world`, o hub de governança que coordena o harness do Antigravity em quatro
repositórios independentes: governança, Core, camada 3rd-party e laboratório de testes.

## Audience
Pessoas desenvolvedoras que usam agentes de código e querem entender ou adotar um harness. Leem em desktop,
chegam pelo GitHub e conhecem hooks, CI e MCP. (assumido)

## Primary job
Entender como o projeto é feito: os quatro repositórios, o fluxo Propor, Validar, Compor e Memória, e os
elos que uma chamada de ferramenta atravessa.

## Format
Site de apresentação de projeto. Opening screen: composed opening.

## Content inventory
- Available: README em pt-BR e inglês, documentos 01 a 07, três ADRs, matriz de paridade, `drift-check.sh`.
- Números, sempre como retrato datado de 2026-12-01: backlog 11/11, drift-check 6/6, always_on 21,9 de 22 KB,
  76/76 testes no Core. APP Desktop 2.0 permanece `UNKNOWN` e isso aparece.
- To invent: títulos e textos de apoio, sempre a partir dos documentos.
- Não publicar: caminhos locais da máquina e link do repositório privado de benchmark.

## Tone
- Feels: preciso, confiante, físico. (assumido)
- Never: ficção científica genérica.

## Motion
Immersive (WebGL). O que se move de verdade: uma hipótese que é comparada com a base, repositórios que se
equilibram por contrato, chamadas que passam ou param em cada elo.

## References
- Likes: a comparar entre três climas (escuro e luminoso, claro e editorial, cor intensa e gráfica).
- Avoid: grafo de nós brilhando, neon.
- Pedido em 2026-12-03: abertura em filme animado, com o hub no topo e os três repositórios, em 3D com glassmorphism. Sem pêndulo.
- Pedido em 2026-12-02: processo em fluxograma com caminhos percorridos, transição real entre menus e fundo de partículas
  inspirado em https://antigravity.google (sem marca nem paleta do Google).

## Brand assets
Nenhum além dos diagramas atuais do repositório. Não usar logotipo nem marca do Google.

## Constraints
- Stack: HTML, CSS e three.js empacotado localmente, sem CDN.
- Accessibility: WCAG 2.2 AA, movimento reduzido, controle de pausa, versão sem WebGL.
- Languages: pt-BR primeiro, inglês na fase de aplicação. (assumido)
- Themes: um por direção. (assumido)

## Success
Parecer super premium, com movimento que explica os fluxos.
