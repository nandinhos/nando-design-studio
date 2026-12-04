# nando-design-studio

Plugin de design para Claude e Claude Code: briefing → direções → design system aprovado → aplicação → auditoria visual automática.

Site: https://nandodesign.fssdev.com.br

## Instalar

Claude Code:

```
/plugin marketplace add nandinhos/nando-design-studio
/plugin install nando-design-studio@nando-design-studio
```

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `plugin/` | O plugin (skills, referências, templates, script de auditoria) |
| `site/` | A página do plugin, feita pelo próprio plugin (`site/design/` guarda briefing, design system e auditoria) |
| `examples/` | Estudos de caso e direções gerados com o plugin (ex.: `examples/antigravity-world/`) |
| `deploy/` | Docker + Caddy para a VPS |
| `.claude-plugin/marketplace.json` | Torna o repositório um marketplace de plugin |
