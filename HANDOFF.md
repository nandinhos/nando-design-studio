# HANDOFF (temporário)

Documento vivo para continuar o trabalho na IDE. Apague quando o site estiver no ar.

_Última atualização: 2026-12-02, sessão Claude (web)._

## Objetivo
Página "ultra premium" do nando-design-studio em `nandodesign.fssdev.com.br`, feita pelo próprio plugin
(pipeline completo), mostrando as capacidades do plugin e métricas em tempo real deste repositório.

## Decisões tomadas
- Repositório = plugin (`plugin/`) + site (`site/`) + deploy (`deploy/`) + marketplace na raiz.
- Stack do site: **Astro** (estático) + endpoint **PHP puro** `/api/stats` com cache de ~5 min e token GitHub read-only.
  Fallbacks: chamada direta à API do GitHub no navegador, depois snapshot gerado no build.
- Idioma: **pt-BR principal**, versão em inglês na mesma página.
- Domínio: `nandodesign.fssdev.com.br` (Caddy com HTTPS automático).
- Commits direto na `main` autorizados.
- Lane do plugin: **Full**, modo **híbrido** (aprovações em artefatos Claude, código no repo).

## Progresso
- [x] Estrutura do repositório, plugin e marketplace validados
- [x] Fase 1: briefing (Gate A) → `site/design/BRIEF.md`
- [x] Fase 2: direções → escolhida **A · Prova** (canvas https://claude.ai/artifact/PrmWtZVW81mJrgjk63cJDq)
- [ ] Fase 3: design system (Gate B) → artefato https://claude.ai/artifact/SxLR1NvVtEcnQCFR42zBFw + `site/design/tokens.css`, `DESIGN.md`, `components.css` (aguardando aprovação)
- [ ] Fase 4: site Astro + endpoint PHP
- [ ] Fase 5: auditoria → `site/design/audit/audit.json`
- [ ] Deploy: Docker + Caddy em `deploy/`, instruções abaixo
- [ ] Publicar o site e remover este arquivo

## Como continuar na IDE
1. `git pull` na `main`.
2. Instale o plugin localmente: `/plugin marketplace add ./` e `/plugin install nando-design-studio@nando-design-studio`.
3. Retome pela fase marcada como próxima acima, com `/nando-design-studio:studio` (o plugin detecta o `site/design/` existente).

## Deploy (será preenchido na fase 4)
_Pendente._
