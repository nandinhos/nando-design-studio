# HANDOFF (temporário)

Documento vivo para continuar o trabalho na IDE. Apague quando o site estiver no ar.

_Última atualização: 2026-12-02, sessão Claude (web)._

## Objetivo
Página do nando-design-studio em `nandodesign.fssdev.com.br`, feita pelo próprio plugin (pipeline completo),
mostrando as capacidades do plugin e métricas em tempo real deste repositório.

## Decisões tomadas
- Repositório = plugin (`plugin/`) + site (`site/`) + deploy (`deploy/`) + marketplace na raiz.
- Site: **Astro 7** estático + endpoint **PHP** `GET /api/stats` (cache de 5 min, token GitHub opcional).
  Fallbacks das métricas: endpoint → API do GitHub direto no navegador → snapshot gerado no build.
- Idioma: **pt-BR** em `/`, **inglês** em `/en/`.
- Design system aprovado: **Prova** (direção A). Fonte única dos tokens: `site/design/tokens.py` → `python3 site/design/build-tokens.py` → `tokens.css`.
- Domínio: `nandodesign.fssdev.com.br`. Commits direto na `main` autorizados.

## Progresso
- [x] Estrutura do repositório, plugin e marketplace validados
- [x] Fase 1: briefing (Gate A) → `site/design/BRIEF.md`
- [x] Fase 2: direções → escolhida **A · Prova** (canvas https://claude.ai/artifact/PrmWtZVW81mJrgjk63cJDq)
- [x] Fase 3: design system aprovado (Gate B) → artefato https://claude.ai/artifact/SxLR1NvVtEcnQCFR42zBFw + `site/design/`
- [x] Fase 4: site Astro + endpoint PHP
- [x] Fase 5: auditoria do plugin → **0 falhas, 0 avisos** (pt e en, desktop/tablet/celular) → `site/design/audit/`
- [x] Arquivos de deploy: Docker + Caddy em `deploy/`
- [ ] **Deploy na VPS** (passos abaixo)
- [ ] Publicar uma release `v0.1.0` com o arquivo `.plugin` (a página já mostra a versão quando existir)
- [ ] Remover este arquivo

## Rodar localmente
```bash
cd site
npm ci
npm run dev          # http://localhost:4321 (sem /api/stats: a página cai no fallback da API do GitHub)
npm run audit        # build + php -S + auditoria do plugin + grava o resultado na página + rebuild
```
O `npm run audit` precisa de PHP 8.1+ e do Chromium do Playwright (`npx playwright install chromium`).
Rode `npm run audit` antes de cada deploy: o placar exibido na página vem dele.

## Deploy na VPS

Ainda não testado em container (a sessão não tinha Docker). Primeiro passo na VPS: validar.

1. **DNS:** registro `A` (e `AAAA`, se houver IPv6) de `nandodesign.fssdev.com.br` apontando para o IP da VPS.
2. **Token (opcional, recomendado):** GitHub → Settings → Developer settings → Fine-grained tokens,
   acesso "Public repositories (read-only)", sem outras permissões.
3. **Na VPS:**
   ```bash
   git clone https://github.com/nandinhos/nando-design-studio.git && cd nando-design-studio
   cp deploy/.env.example deploy/.env      # preencha GITHUB_TOKEN
   docker compose -f deploy/docker-compose.yml config      # valida o compose
   docker compose -f deploy/docker-compose.yml build
   docker compose -f deploy/docker-compose.yml run --rm --no-deps -e SITE_ADDRESS=:80 web caddy validate --config /etc/caddy/Caddyfile
   docker compose -f deploy/docker-compose.yml up -d
   curl -s https://nandodesign.fssdev.com.br/api/stats | head -c 200
   ```
4. **Se a VPS já tem um proxy (Nginx, Traefik, outro Caddy) nas portas 80/443:** no `.env` use
   `SITE_ADDRESS=:80`, `HTTP_PORT=127.0.0.1:8088`, `HTTPS_PORT=127.0.0.1:8443` e aponte o proxy existente
   para `http://127.0.0.1:8088` (ele cuida do HTTPS).
5. **Atualizar depois:** `git pull && docker compose -f deploy/docker-compose.yml up -d --build`.

## Pontos de atenção
- `site/design/components.css` é a cópia de código do `bundle.css` do artefato (sem o `@import` da fonte,
  que no site vai no `<head>`). Mudou um, mude o outro.
- CSP no `deploy/Caddyfile` libera só Google Fonts e `api.github.com`. Novo serviço externo = ajustar a CSP.
- A contagem "o plugin em números" e os papéis de cor são lidos dos arquivos no build: nada é digitado à mão.
