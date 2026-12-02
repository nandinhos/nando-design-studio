# Design brief: nando-design-studio (site)

_Confirmado em 2026-12-02. Campos marcados (assumed) foram inferidos e não confirmados explicitamente._

## Subject
Página do nando-design-studio, um plugin open source para Claude e Claude Code que faz design de
interfaces web de ponta a ponta: briefing → direções → design system aprovado → aplicação → auditoria
visual automática.

## Audience
Devs e designers que já usam Claude ou Claude Code, com foco na comunidade brasileira (assumed).
Chegam pelo desktop, a partir de post, link no GitHub ou indicação; leem em pt-BR, parte em inglês.

## Primary job
Fazer o visitante **instalar o plugin**. O comando de instalação é a ação principal; o GitHub é
secundário.

## Format
Página de produto. Opening screen: composed opening.

## Content inventory
- Available: o plugin real (5 skills, referências, script de auditoria com 17 checagens), o material
  deste próprio projeto (briefing, direções, design system, resultado da auditoria) e métricas ao vivo
  do repositório `nandinhos/nando-design-studio` via API do GitHub.
- To invent: todo o texto da página, os exemplos visuais de "padrão genérico vs. escolha do plugin".

## Tone
- Feels: a definir nas direções (o plugin propõe três linhas contrastantes: ateliê de precisão,
  pôster gráfico, editorial de luxo)
- Never: genérico de IA (o site não pode cometer nenhum vício listado em `anti-patterns.md`)

## References
- Likes: não informadas.
- Avoid: o visual típico de landing page gerada por IA (creme + terracota, preto + neon, kit de cards
  SaaS, eyebrows, faixa de KPIs no hero).

## Brand assets
Nenhum. A identidade nasce neste projeto. Sem mascote.

## Constraints
- Stack: Astro (estático) + endpoint PHP `/api/stats` com cache; deploy Docker + Caddy em VPS.
- Accessibility: WCAG 2.2 AA
- Languages: pt-BR (principal) e en
- Themes: claro e escuro (segue o sistema, com alternância manual)
- Other: carregamento rápido; domínio `nandodesign.fssdev.com.br`.

## Success
Parecer ultra premium, provar na prática o que o plugin faz e passar na própria auditoria sem falhas.
