# Prompt Mestre — Claude Code (Cole no chat do Claude Code)

```text
Leia AGENTS.md, CLAUDE.md, .claude/skills/MANIFEST-SKILLS.md, components-vault/MANIFEST.md e src/data/portfolio.ts.
Ative e siga todas as skills que estiverem instaladas em `.claude/skills/` e `.claude/commands/`.

Estamos construindo meu site pessoal / portfólio interativo em Next.js (App Router + TypeScript + Tailwind CSS, static export para Firebase Hosting), SEM sistema de pagamentos ou checkout.

Execute nesta ordem, validando cada etapa:

ETAPA 1 — Ingestão de Projetos Locais e Sites em Produção
1. Rode `npm run inspect:local` para ler com segurança os metadados, executáveis/launchers e textos explicativos de `E:\F1 - Programa` e `E:\Mecatron\MecatronApp` (NUNCA abra ou exponha conteúdo de arquivos `.bin`). Enriquecer os textos técnicos de F1 Telemetry e MecatronApp em `src/data/portfolio.ts` com detalhes reais encontrados nos READMEs/projetos.
2. Rode `npm run capture:sites` para capturar screenshots desktop e mobile de `https://convitefacilapp.com.br/`, `https://delalume.web.app/` e `https://moldevo3d.web.app/`. Leia `scripts/sites-snapshot.json` e atualize a descrição e features reais do Moldevo 3D em `src/data/portfolio.ts`.

ETAPA 2 — Integração do `components-vault/` (Cinto de Utilidades)
3. Verifique todas as pastas `components-vault/01-` a `14-`. Para cada pasta onde eu já coloquei os arquivos baixados, adapte o componente premium para React + TypeScript + Tailwind no arquivo correspondente de `src/components/sections/`, harmonizando 100% com a paleta Dark Tech Editorial (`#09090B`, `#0D1117`, `#38BDF8` para engenharia e `#F59E0B` exclusivo para o troféu Avalia 2025 e o Roadmap 2027).
4. Prioridade máxima na `Linha do Tempo que se Desenha` (`DrawingTimelineSection.tsx`), conectando minha evolução de 2020 até o plano de 2027 (Pós em IA jan-dez/2027, AWS Certified Cloud Practitioner e Certificação Oficial Elastic) e os dois vídeos da evolução da F1 (05/01/2026 e 21/08/2026).
5. Conecte todas as imagens reais encontradas em `public/assets/images/` (especialmente `avalia-2025.png` e `avatar-matheus.jpg`) e `public/assets/projects/` nos componentes (com fallback elegante caso alguma imagem ainda não exista).

ETAPA 3 — Performance, SEO & Build Estático
6. Ative boas práticas de performance: `prefers-reduced-motion`, carregamento lazy com `IntersectionObserver`, sem layout shift e responsividade impecável em mobile (390px) e desktop (1440px).
7. Rode `npm run build`, corrija qualquer erro de TypeScript/lint e confirme que a pasta `/out` foi gerada limpa e pronta para o Firebase Hosting.

Ao terminar, me entregue um resumo objetivo do que foi integrado do vault, quais imagens ainda faltam (se houver) e os comandos finais para eu testar localmente e publicar.
```
