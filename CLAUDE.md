# CLAUDE.md — Instruções Específicas para Claude Code

Leia e siga integralmente `AGENTS.md` e `components-vault/MANIFEST.md` antes de editar qualquer arquivo.

## Fluxo de Trabalho no Windows (Claude Code)
1. **Diagnóstico inicial:** verifique o que já foi populado em `components-vault/`, `public/assets/` e rode `npm run inspect:local` para ler os metadados seguros de `E:\F1 - Programa` e `E:\Mecatron\MecatronApp`.
2. **Captura dos 3 sites no ar:** execute `npm run capture:sites` para baixar os prints atualizados de `convitefacilapp.com.br`, `delalume.web.app` e `moldevo3d.web.app`, e atualize a descrição do **Moldevo 3D** em `src/data/portfolio.ts` com base no `scripts/sites-snapshot.json`.
3. **Integração do Vault:** para cada pasta de `components-vault/01-` a `14-` que contiver arquivos baixados, adapte o código para o componente alvo correspondente em `src/components/sections/`, preservando tipagem estrita TypeScript, dados de `src/data/portfolio.ts` e o tema Dark Tech Editorial.
4. **Obrigatório:** dê atenção especial à `Linha do Tempo que se Desenha` (`src/components/sections/DrawingTimelineSection.tsx`) cobrindo de 2020 até o **Roadmap 2027** (Pós em IA jan→dez/2027, AWS Cloud Practitioner e Certificação Elastic).
5. **Validação final:** execute `npm run build` e garanta zero erros de TypeScript, zero warnings bloqueantes e exportação limpa em `/out`.

## Onde Estão as Skills Locais
Leia `.claude/skills/MANIFEST-SKILLS.md`. Todas as skills baixadas pelo Matheus ficam em `.claude/skills/<nome-da-skill>/` (ou em `.claude/commands/` caso sejam slash commands `.md`).

## Skills Prioritárias no Claude Code
Ative conforme a etapa: `site-direcao-de-arte`, `site-copy`, `site-animacoes`, `site-responsivo`, `Otimização de Página`, `site-auditoria`, `site-publicacao`, `Extrair Design System (Claude Code)`.
