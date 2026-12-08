# AGENTS.md — Governança do Portfólio Interativo (Matheus Sant Ana)

Este repositório é o **site pessoal e portfólio interativo** de **Matheus Sant Ana Oliveira** (Desenvolvedor Back-end C#/.NET, AWS, ELK Stack & Observabilidade, e Builder de Produtos SaaS).

## Regras Invioláveis
1. **NÃO criar checkout, carrinho, loja ou gateway de pagamento.** Este projeto é exclusivamente um site pessoal / portfólio interativo.
2. **Exportação estática obrigatória:** manter `output: 'export'` e `images: { unoptimized: true }` em `next.config.ts` para hospedagem gratuita no **Firebase Hosting (Spark)**.
3. **Fonte única de verdade:** todos os dados reais de carreira, métricas, projetos, certificações e Roadmap 2027 estão em `src/data/portfolio.ts`. Não inventar empresas, métricas ou datas.
4. **Segurança ao inspecionar MecatronApp (`E:\Mecatron\MecatronApp`):** NUNCA ler, expor ou incluir conteúdo real de arquivos `.bin` sensíveis. Usar apenas telas com amostras genéricas ou diagramas fiéis da interface.
5. **Performance & Acessibilidade:** respeitar `prefers-reduced-motion`, lazy-mount de animações pesadas via `IntersectionObserver`, contraste AA/AAA no tema escuro e manter nota alta no PageSpeed Mobile e Desktop.

## Direção de Arte — Dark Tech Editorial
- **Fundo:** `#09090B` (Obsidian) e `#0D1117` (Graphite) com painéis em vidro fosco escuro (`rgba(255,255,255,0.03)` + borda `rgba(255,255,255,0.08)`).
- **Acento Principal (Engenharia/Cloud):** Azul Elétrico `#38BDF8`.
- **Acento de Conquista (Exclusivo para Avalia 2025 e Roadmap 2027):** Dourado/Âmbar `#F59E0B`.
- **Regra de Estúdio:** máximo de 1 componente de alto impacto visual por dobra — nunca poluir a interface.

## Fontes Locais & Automação de Assets
1. **`components-vault/`:** leia `components-vault/MANIFEST.md`. Todos os 14 componentes premium baixados pelo Matheus ficam nas pastas numeradas `01-` a `14-`. Converta-os para React/TypeScript/Tailwind mantendo a paleta Dark Tech Editorial.
2. **Sites em produção:** rode `node scripts/capture-sites.mjs` (ou peça para o usuário rodar `2-Capturar-Prints-Sites.bat`) para capturar prints desktop/mobile e metadados de:
   - `https://convitefacilapp.com.br/`
   - `https://delalume.web.app/`
   - `https://moldevo3d.web.app/` (use `scripts/sites-snapshot.json` para enriquecer a copy real do Moldevo 3D em `src/data/portfolio.ts`!)
3. **Projetos locais no disco `E:\`:** rode `powershell -ExecutionPolicy Bypass -File scripts/inspect-local-projects.ps1` para mapear executáveis, launchers e textos explicativos de:
   - `E:\F1 - Programa` (incluindo o launch program e texto explicativo)
   - `E:\Mecatron\MecatronApp` (incluindo estrutura WinForms, ignorando `.bin`)
4. **Assets pessoais:** verificar `public/assets/images/avalia-2025.png`, `public/assets/images/avatar-matheus.jpg` e `public/assets/cv/Curriculo-Matheus-Sant-Ana.pdf`.


## Localização Oficial das Skills do Projeto
- **Claude Code:** `.claude/skills/<nome-da-skill>/` (formato `SKILL.md`) e `.claude/commands/` (formato slash command `.md`). Inventário completo em `.claude/skills/MANIFEST-SKILLS.md`.
- **Google Antigravity:** `.agent/skills/<nome-da-skill>/` (espelhado automaticamente via `7-Sincronizar-Skills.bat`, além da skill exclusiva `extrair-design-system-antigravity/`).
- Antes de executar etapas de design, copy, animação, otimização ou auditoria, verifique se a skill correspondente já foi populada nessas pastas e siga suas instruções.

## Ordem Recomendada de Skills Instaladas
1. `site-briefing` + `site-direcao-de-arte` + `UI-UX Design` (alinhar Design System Dark Tech Editorial)
2. `Extrair Design System (Claude Code / Antigravity)` (se houver template de Design System adicionado)
3. `site-copy` (refinar headlines e microcopy técnica sem clichês)
4. `site-animacoes` + `site-imagens` (integrar os 14 componentes do `components-vault/` e os prints reais)
5. `site-responsivo` + `Boas práticas pra sua página` + `Otimização de Página`
6. `site-auditoria` + `site-publicacao` (validar `npm run build`, SEO, JSON-LD, `llms.txt` e Firebase Hosting)
