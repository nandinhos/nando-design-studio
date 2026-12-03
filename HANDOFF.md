# HANDOFF (temporário)

Ponto de retomada para uma nova sessão. Apague depois da release `v0.1.0`.
_Atualizado em 2026-12-03. Repositório público: não escreva aqui dados da VPS._

## Onde estamos
- **Site no ar:** https://nandodesign.fssdev.com.br, com a VPS em `a33d089`. A `main` está à frente: o que veio depois ainda não foi publicado na VPS.
- **Foco atual:** mostrar o plugin criando design premium com motion e WebGL, não mexer na página vitrine em si.
- **Já no GitHub:** a ampliação de motion em `plugin/` e a pasta `examples/`. Confira com `git status`.

## Decisões do usuário
1. Tema do exemplo: apresentar o hub `antigravity_world` (https://github.com/nandinhos/antigravity_world), com foco nos
   fluxos e em como o projeto é feito. Motion imersivo com WebGL.
2. **B, Contrapeso** é a direção escolhida para o design system do Antigravity World.
3. **As três direções (A Bancada, B Contrapeso, C Elos) entram na vitrine e no portfólio.** Gostou das três.

Assumido, não confirmado: público desenvolvedor, pt-BR primeiro e inglês depois, exemplo em `examples/`.

## Próximos passos, em ordem
1. **Gate B: aprovado em 2026-12-03** (`design/system.html` e `design/DESIGN.md`). Histórico: aprovado em parte em 2026-12-02;
   a balança foi recusada e trocada por fluxograma vivo, partículas e menus com movimento. O fluxograma foi aprovado em 2026-12-03.
   A abertura com móbile ("pêndulo") foi recusada e virou um filme 3D em vidro. O vidro ao vivo travava (3 fps no teste por software)
   e virou vídeo pré-renderizado. O usuário aprovou o filme em 2026-12-03. Os 4 MP4 (light/dark × wide/narrow) estão em `design/film/`;
   para regravar um, `npm run film -- light-narrow`.
   Tokens, tipografia, componentes e voz estão travados: só mudar com pedido.
2. **Fase 4 (próximo passo):** página completa do Antigravity World na linguagem da B. **Fase 5:** auditoria.
3. **Vitrine e portfólio:** levar as três direções ao site. Falta decidir com o usuário o formato (seção na página,
   rota própria ou os dois). Pontos técnicos:
   - o `deploy/Dockerfile` não copia `examples/` para o build do site;
   - os 750 KB de JS só podem carregar sob demanda;
   - as fontes são locais, e a CSP do `deploy/Caddyfile` só libera `fonts.gstatic.com` em `font-src`:
     será preciso adicionar `'self'`.
4. **Pendências antigas:** pausa no `site/api/stats.php` após erro do GitHub; erros de console contarem como falha no
   `audit.cjs`; release `v0.1.0` com o arquivo `.plugin`; apagar este arquivo.

## Estado da fase 3 (B, Contrapeso): aprovada
Em `examples/antigravity-world/`:
- `src/system_page.py` gera `design/system.html` e a tabela de contraste do `design/DESIGN.md`. `src/scene_html.py` tem a
  marcação de cena usada pelas duas páginas. `design/system-page.css` é só o layout da prévia.
- `src/tokens.py` guarda os 42 pares de contraste e falha se um ficar abaixo do mínimo.
- **Fluidez (2026-12-03, navegador por software, 1900×900):** abertura de 3 para 60 fps; 3 de 609 quadros do vídeo descartados.
- **Auditoria com o vídeo:** axe com 0 violações e 1 falha falsa por tema, em tablet: "Candidato" é uma etapa do fluxograma fora da área visível do mapa.
  Rode com a CPU livre; com a máquina ocupada surgem falhas falsas de contraste nos menus.
- Auditoria do `system.html`: audite com o filme congelado (`?theme=dark&t=5&beat=3`). Com ele andando, `canvas-contrast`
  pode acusar os botões de capítulo, porque lê a cor num capítulo e fotografa no seguinte.
- `npm run check` cobre as cinco cenas, a troca de tema, abas, menu, aviso e janela.

Armadilha: captura congelada (`?t=`) esconde o botão de pausa e deixa o painel menor. No celular, confira também ao vivo.
Pendente para a vitrine: na B do `DIRECTIONS.html`, em 390 px, o painel ainda corta a base das placas. No `system.css` já foi corrigido.
Para processos, o usuário quer fluxograma semântico com movimento, não metáfora. Dados em `src/flow-data.js`, motor em `src/flow.js`,
partículas em `src/field.js`, marcador de menus em `src/glide.js`. Filme: `src/film.js` desenha os quadros, `scripts/record.cjs` grava em `design/film/`, `src/player.js` toca. Os elos dos hooks devem seguir o mesmo padrão.

## O que o plugin ganhou
- `studio/references/motion.md`: níveis calmo, cinematográfico e imersivo.
- Campo Motion no briefing, storyboard e cena ao vivo nas direções, clichês de 3D em `anti-patterns.md`.
- `audit.cjs`: `canvas-contrast` e `canvas-reduced-motion`, só em páginas com `<canvas>`.

## Comandos
```bash
cd examples/antigravity-world && npm ci && npm run build && npm run check
cd examples/antigravity-world && npm run serve   # localhost:4330, /system.html e /DIRECTIONS.html
cd site && node ../plugin/skills/design-audit/scripts/audit.cjs http://127.0.0.1:4330/DIRECTIONS.html --out /tmp/agw-audit --wait 1500 --use-project-deps
```
- `?t=5&beat=2` congela a cena para capturas; `scripts/shot.cjs` faz isso em lote.
- Auditoria do `DIRECTIONS.html`: 3 falhas `font-families` e 3 avisos `off-token-colors` são esperados, porque há três
  identidades na mesma página.
- `site/` exige Node 22.23.4 ou mais novo; em 2026-12-02 a máquina tinha 22.22.1. `examples/` funciona com ele.

## Cuidados
- O plugin **não está instalado** nesta máquina: as skills foram seguidas lendo os arquivos. Para testar de verdade,
  instale pelo marketplace local e rode a skill `studio` numa sessão nova.
- Fluidez em placa de vídeo real não foi medida; o navegador de teste renderiza por software.
- `--use-project-deps` executa código do projeto: só em projeto confiável.
- No exemplo: números são retrato de 2026-12-01, sem caminhos locais e sem link do `benchmark-antigravity` (privado).
- Não escrever no repositório `antigravity_world` sem pedido.

## Site e deploy
- Site: Astro em `site/`, endpoint `site/api/stats.php`, tokens em `site/design/tokens.py`. Antes de publicar: `npm run audit`.
- `site/design/components.css` é a cópia de código do `bundle.css` do artefato do design system Prova
  (https://claude.ai/artifact/SxLR1NvVtEcnQCFR42zBFw): mudou um, mude o outro.
- Deploy atrás de um Nginx: `deploy/.env` com `SITE_ADDRESS=:80`, `HTTP_PORT=127.0.0.1:8088`, `HTTPS_PORT=127.0.0.1:8443`.
  Atualizar no servidor: `git pull && docker compose -f deploy/docker-compose.yml up -d --build`.
- Sem `GITHUB_TOKEN`, a API do GitHub limita a 60 consultas por hora por IP, e as métricas podem ficar desatualizadas.
