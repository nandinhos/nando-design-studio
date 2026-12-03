# Exemplo: Antigravity World

Fase 2 do fluxo (direções) para um briefing **imersivo**. Abra `design/DIRECTIONS.html` no navegador.

- `design/BRIEF.md`: briefing. `design/DIRECTIONS.html`: as três direções, com a cena ao vivo.
- `design/system.html` e `design/DESIGN.md`: design system da direção B, Contrapeso (fase 3).
- `design/film/`: filme da abertura, pré-renderizado. `npm run film` grava de novo (exige ffmpeg; levou perto de 18 minutos por versão larga).
- `npm run serve`: prévia em http://localhost:4330. O `http.server` do Python não serve: sem Range, o vídeo não salta entre capítulos.
- `src/`: cenas e o gerador da página. Para reconstruir: `npm ci && npm run build`.
- `?t=5` congela a cena em 5 segundos e `&beat=2` escolhe a etapa (para capturas).
- Fontes (SIL OFL 1.1, via Fontsource) e three.js (MIT) ficam no repositório, sem CDN.
