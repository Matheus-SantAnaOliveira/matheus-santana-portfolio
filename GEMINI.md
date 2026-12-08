# GEMINI.md — Instruções Específicas para Google Antigravity

Leia e siga integralmente `AGENTS.md` e `components-vault/MANIFEST.md` antes de propor ou executar alterações.

## Papel do Google Antigravity neste Projeto
1. **Inspeção visual e de navegador:** use a capacidade de browser/preview para acessar `https://convitefacilapp.com.br/`, `https://delalume.web.app/` e `https://moldevo3d.web.app/`, capturar screenshots limpos em `public/assets/projects/` e atualizar `src/data/portfolio.ts` com os detalhes reais do **Moldevo 3D**.
2. **Inspeção dos projetos locais:** leia `scripts/local-projects-report.json` (gerado por `npm run inspect:local`) ou inspecione `E:\F1 - Programa` e `E:\Mecatron\MecatronApp` (sem jamais ler arquivos `.bin`).
3. **Polimento Visual & UI/UX:** integre os templates de `components-vault/` mantendo a estética Dark Tech Editorial, valide animações com `prefers-reduced-motion`, gere/otimize a imagem `public/assets/images/og-cover.png` (1200x630) e teste responsividade em 390px, 768px e 1440px.
4. **Build & Auditoria:** valide `npm run build`, verifique links quebrados, SEO (`robots.txt`, `sitemap.xml`, `llms.txt`, JSON-LD) e confirme prontidão para `firebase deploy --only hosting`.

## Onde Estão as Skills Locais
Verifique `.agent/skills/` (populado via `7-Sincronizar-Skills.bat` a partir de `.claude/skills/`, incluindo a exclusiva `extrair-design-system-antigravity/`).

## Skills Prioritárias no Antigravity
Ative conforme a etapa: `UI-UX Design`, `site-imagens`, `site-animacoes`, `site-responsivo`, `Boas práticas pra sua página`, `site-auditoria`, `Extrair Design System (Antigravity)`.
