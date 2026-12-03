# HANDOFF (temporário)

Ponto de retomada para uma nova sessão. Apague depois da release `v0.1.0`.
_Atualizado em 2026-12-02. Repositório público: não escreva aqui dados da VPS._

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
1. **Terminar a fase 3 (design system da B):** criar `design/system.html` e `design/DESIGN.md` em
   `examples/antigravity-world/`, auditar em claro e escuro e pedir a aprovação (Gate B).
   Conteúdo obrigatório: `plugin/skills/design-system/SKILL.md`, seção 3.1.
2. **Fase 4:** página completa do Antigravity World na linguagem da B. **Fase 5:** auditoria.
3. **Vitrine e portfólio:** levar as três direções ao site. Falta decidir com o usuário o formato (seção na página,
   rota própria ou os dois). Pontos técnicos:
   - o `deploy/Dockerfile` não copia `examples/` para o build do site;
   - os 750 KB de JS só podem carregar sob demanda;
   - as fontes são locais, e a CSP do `deploy/Caddyfile` só libera `fonts.gstatic.com` em `font-src`:
     será preciso adicionar `'self'`.
4. **Pendências antigas:** pausa no `site/api/stats.php` após erro do GitHub; erros de console contarem como falha no
   `audit.cjs`; release `v0.1.0` com o arquivo `.plugin`; apagar este arquivo.

## Estado da fase 3 (B, Contrapeso)
| Arquivo em `examples/antigravity-world/` | Estado |
|---|---|
| `design/BRIEF.md`, `design/DIRECTIONS.html`, `design/previews/` | Prontos e testados |
| `src/tokens.py` → `design/tokens.css` | Pronto; contraste AA verificado nos dois temas |
| `design/system.css` | Componentes escritos, **nunca renderizados** |
| `src/balance.js` (balança: H₀ contra candidato, conta o fluxo) | Compila, **nunca vista na tela** |
| `src/system.js` (tema, abas, modal, toast, cenas) | Compila, espera o `system.html` |
| `design/system.html`, `design/DESIGN.md` | **Não existem** |

O `system.js` espera encontrar no HTML:
- cenas em `<section data-scene="mobile">` e `data-scene="balance"`, com a mesma marcação interna de `src/page.py`
  (`.opening`, `canvas`, `svg.still`, `.copy`, `.panel`, `[data-beat]`, `[data-note]`, `[data-pause]`);
- `input[name=theme]` (light e dark), `[data-role]` com `.chip` e `[data-value]`, `role=tablist`;
- `#modal` (`<dialog>`), `[data-open]`, `#toast`, `[data-toast]`, `[data-menu]`, `form[data-demo]`.

Etapas da balança: Propor (candidato fora), Validar (pendurado, equilibra), Compor (ganho líquido, a viga pende),
Memória (um registro desce no cordão). Ideia ainda não desenhada para os elos dos hooks: placas em corrente vertical.

## O que o plugin ganhou
- `studio/references/motion.md`: níveis calmo, cinematográfico e imersivo.
- Campo Motion no briefing, storyboard e cena ao vivo nas direções, clichês de 3D em `anti-patterns.md`.
- `audit.cjs`: `canvas-contrast` e `canvas-reduced-motion`, só em páginas com `<canvas>`.

## Comandos
```bash
cd examples/antigravity-world && npm ci && npm run build && npm run check
python3 -m http.server 4330 --bind 127.0.0.1 -d examples/antigravity-world/design   # abra /DIRECTIONS.html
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
