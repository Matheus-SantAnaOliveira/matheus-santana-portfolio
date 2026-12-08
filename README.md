# Matheus Sant Ana — Portfólio Interativo (Fase 2 · v2)

Projeto Next.js (App Router + TypeScript + Tailwind CSS) com exportação estática para **Firebase Hosting (Spark)**, SEO técnico completo (`sitemap.xml`, `robots.txt`, `llms.txt`, JSON-LD `Person` + `WebSite`), pastas oficiais para suas **17 skills** do Claude Code e Google Antigravity, pasta `components-vault/` para os 14 componentes premium e launchers `.bat` de duplo clique no Windows.

## Estrutura Principal
- `.claude/skills/` + `.claude/commands/` — Pastas oficiais do Claude Code para suas skills + `MANIFEST-SKILLS.md`
- `.agent/skills/` — Pasta oficial do Google Antigravity (sincronizada via `7-Sincronizar-Skills.bat`)
- `components-vault/` — Pastas `01-` a `14-` + `MANIFEST.md` para receber seus componentes premium
- `src/data/portfolio.ts` — Fonte única de verdade (carreira, métricas, projetos, certificações e Roadmap 2027)
- `src/components/sections/` — Todas as 8 dobras funcionais no tema Dark Tech Editorial marcadas com `VAULT HOOK`
- `prompts/` — Prompts mestres prontos para Claude Code e Google Antigravity + checklist rápido
- `scripts/` — Captura automática via Playwright (`capture-sites.mjs`) + inspeção segura dos projetos em `E:\` (`inspect-local-projects.ps1`)
- `1-Abrir-Projetos-Locais.bat` até `7-Sincronizar-Skills.bat` — Atalhos de duplo clique no Windows
