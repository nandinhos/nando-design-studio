> Referência visual: [artefato Design System "Prova"](https://claude.ai/artifact/SxLR1NvVtEcnQCFR42zBFw) · Direções: [canvas](https://claude.ai/artifact/PrmWtZVW81mJrgjk63cJDq)
> Status: **aprovado em 2026-12-02 (Gate B)**. Tokens: `tokens.css` (gerado por `build-tokens.py` a partir de `tokens.py`). Componentes: classes `p-` em `components.css`. Cores `exhibit-*`: só para mostrar as direções descartadas.

# Prova

O design system da página do **nando-design-studio**. Nome de trabalho: **Prova**.

## A ideia

A página é uma prova de gráfica em revisão. Cada escolha aparece medida, anotada e conferida, porque é isso que o plugin faz: ele não só desenha, ele mede antes de entregar. O visual vem dos materiais reais da revisão gráfica: o papel cinza-frio da prova, a folha branca sobre a mesa, as marcas de corte e de registro, a barra de controle de cor e a caneta vermelha do revisor.

**Gesto de assinatura:** uma camada de anotação de revisor sobre a própria página. Cotas, entrelinha, contraste e espaçamentos são **calculados ao vivo** a partir dos estilos reais e desenhados em vermelho de prova. Liga e desliga com a tecla `M` ou um botão. É o único lugar onde o sistema é ousado; todo o resto fica calmo.

## Princípios

1. **Todo número mostrado é medido.** Nenhuma anotação, métrica ou contador é decorativo. Se o valor não vem da página ou da API, ele não aparece.
2. **Vermelho é correção.** O vermelho de prova (`color-mark`) aparece só na camada de anotação, em falhas da auditoria e em erros. Ações principais são em tinta (`color-accent`).
3. **Folha sobre a mesa.** O fundo é o papel de prova (`color-bg`); o conteúdo importante fica numa folha (`color-surface-raised` + `shadow-sheet`). No escuro, a folha é mais clara que a mesa.
4. **Uma família, várias larguras.** Instrument Sans com eixo de largura: estreita e pesada nos títulos, normal no texto. Diferença de hierarquia vem de peso e largura, não de tamanhos novos.
5. **Marcas de registro, não enfeites.** Marcas de corte e de registro (`color-register`) só enquadram algo que está sendo conferido: a abertura e as pranchas.
6. **Quase quadrado.** Raios de 2 a 8 px, como papel aparado. Nada de pílulas, exceto o trilho do switch.
7. **Um movimento ambiente.** As linhas de cota se desenham uma vez ao carregar (`duration-draw`). Todo o resto só se move em resposta à pessoa.

## Cor

| Papel | Claro | Escuro | Uso |
|---|---|---|---|
| `color-bg` | #EDF0F0 | #0E1214 | Papel de prova / mesa |
| `color-surface-raised` | #FFFFFF | #1C2226 | Folha: cards, inputs |
| `color-text` | #15191C | #E8EDEF | Tinta (15,4:1 / 15,9:1) |
| `color-text-muted` | #56616A | #A2AEB5 | Grafite (5,5:1 no papel) |
| `color-accent` | #15191C | #E8EDEF | Botão principal |
| `color-mark` | #D62718 | #FF6A5C | Linhas de anotação, ≥ 24 px |
| `color-mark-text` | #B81F12 | #FF8A7E | Texto de anotação (5,7:1) |
| `color-register` | #0093B8 | #4CC3E0 | Marcas de registro (só gráfico) |
| `color-focus-ring` | #0077A0 | #4CC3E0 | Foco, sempre ≥ 3:1 |

Todos os pares de texto passam AA nos dois temas (conferido por script). O tema escuro foi desenhado como "prova sob luz de mesa": a mesa escurece, a folha sobe em claridade, o vermelho clareia para não vibrar.

## Tipografia

Instrument Sans (Google Fonts, variável: `wdth` 75 a 100, `wght` 400 a 700, com `latin-ext`).

| Estilo | Tamanho | Uso |
|---|---|---|
| `display` | clamp(3.25rem, 6.5vw + 0.5rem, 7rem) · 700 · largura 88 · entrelinha 1,05 | Só o título da abertura |
| `heading` | clamp(2rem, 2.4vw + 1rem, 3rem) · 650 · largura 92 | Títulos de seção |
| `body` | 17 px · 400 · 1,6 | Todo texto corrido |
| `label` | 17 px · 600 | h3, botões, rótulos (mesmo tamanho do body) |
| `small` | 14 px | Legendas, ajuda, meta |
| `annotation` | 14 px · 500 · tabular | Camada de prova |

Abaixo da abertura existem só três tamanhos: heading, body e small. Números sempre com `font-variant-numeric: tabular-nums`. Entrelinha do display nunca abaixo de 1,05 (acentos em maiúsculas: Á, Ç, Ê). Medida de leitura: 65ch.

## Espaço e layout

Escala de 4 px: `space-1` (4) a `space-10` (128). Container de conteúdo 1200 px, composições 1440 px. Grid de 12 colunas no desktop, 4 no mobile. Texto alinhado à esquerda; centralizado nunca. Seções com `space-9` no desktop, `space-8` no mobile.

## Forma e profundidade

`radius-sm` 2 px (controles), `radius-md` 4 px (folhas), `radius-lg` 8 px (mídia, modal). Elevação: `shadow-sheet` (folha), `shadow-overlay` (menus, toasts), `shadow-modal`. No escuro, elevação é claridade, não sombra.

## Movimento

Respostas à pessoa: `duration-fast` / `duration-base` com `ease-out`. O momento ambiente único: as cotas da abertura se desenham em `duration-draw`. Com `prefers-reduced-motion: reduce`, tudo aparece pronto, sem desenhar.

## Voz

1. **Diga o que acontece.** "Copiar comando", não "Clique aqui".
2. **Fale como quem usa.** "Seu projeto", "suas telas"; nada de "solução", "potencializar", "elevar".
3. **Número com unidade e fonte.** "17 checagens", "atualizado há 2 min", nunca "+1000% melhor".
4. **Frases curtas, voz ativa, você.** Uma ideia por frase.
5. **Erro diz como resolver.** "Não foi possível ler o GitHub agora. Mostrando os números de 14h20."

Verbos de botão: Instalar, Copiar comando, Começar o briefing, Ver no GitHub, Mostrar marcas, Ocultar marcas.

## Faça / não faça

| Faça | Não faça |
|---|---|
| Anotar com valores medidos da página | Anotações decorativas ou "LIVE" falso |
| Vermelho só para marca, falha e erro | Botões vermelhos por padrão |
| Hierarquia por peso e largura | Inventar tamanhos intermediários |
| Folha branca sobre papel cinza-frio | Fundo creme, bege ou preto com neon |
| Marcas de corte enquadrando o que é conferido | Marcas espalhadas como ornamento |
| Números tabulares da própria família | Fonte monoespaçada para números |

## Componentes

Botões, campos, seleção (checkbox, rádio, switch, controle segmentado), abas, link, folha, tabela, navegação, aviso e toast, modal, estado vazio, carregamento, e os específicos da marca: **Anotação** (o gesto de assinatura), **Comando** (instalação copiável), **Métrica** (número ao vivo do GitHub) e **Checagem** (linha da auditoria). As classes ficam em `components/bundle.css` (prefixo `p-`).
