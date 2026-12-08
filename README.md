# Matheus Sant Ana — Portfólio Interativo

[![CI](https://github.com/Matheus-SantAnaOliveira/matheus-santana-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Matheus-SantAnaOliveira/matheus-santana-portfolio/actions/workflows/ci.yml)

Portfólio de **Matheus Sant Ana** — Engenharia Back-end (C#/.NET), Cloud & Observabilidade — no ar em
**https://matheussantanadev-imvsx.web.app** (versão em inglês em [`/en`](https://matheussantanadev-imvsx.web.app/en)).

Next.js 15 (App Router) + TypeScript + Tailwind CSS, exportação estática para o **Firebase Hosting**.

## O que tem aqui
- **Home bilíngue** (`/` e `/en`): hero com leque 3D de telas, métricas com odômetro, bento "sobre", cases empilhados no scroll, navegador com os produtos no ar, linha do tempo que se desenha (2020 → Roadmap 2027), certificações e contato.
- **Páginas de case** (`/projetos/<slug>` e `/en/projetos/<slug>`): arquitetura/fluxo, destaques e capturas de cada projeto.
- **Lab Interativo** (`/lab`): 7 desafios que rodam 100% no navegador — C#/LINQ, Python e TypeScript com testes, um mini-Kibana com parser **KQL** próprio, um mini-banco **SQL** em memória, caça a um gargalo N+1 num **trace do OpenTelemetry** e um simulador de fila **RabbitMQ** com Retry, DLQ e redrive.
- **404** no tema, **CSP** e headers de segurança, **GA4 só com consentimento** (LGPD), `sitemap.xml` gerado dos dados (com hreflang), `robots.txt`, `llms.txt` e JSON-LD.

## Comandos
| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build + exportação estática em `out/` |
| `npm run test:e2e` | Testes de ponta a ponta no Chromium (rotas, CSP, layout, idiomas, Lab, acessibilidade com axe) — rode depois do build |
| `npm run deploy` | Build → testes → `firebase deploy` (só publica se tudo passar) |
| `npm run og:lab` / `npm run og:cases` | Regera as imagens de compartilhamento do `/lab` e dos cases |
| `npm run capture:sites` | Recaptura os prints dos produtos no ar |

O CI (GitHub Actions) roda checagem de tipos, build e os testes a cada push.

## Onde mexer
- `src/data/portfolio.ts` — fonte única de verdade (carreira, métricas, projetos, certificações, Roadmap 2027).
- `src/data/portfolio.en.ts` — só os textos em inglês, sobrepostos por `id` (URLs e imagens vêm do arquivo em português).
- `src/data/cases.ts` — fluxos das páginas de case.
- `src/components/sections/` — seções da home · `src/components/lab/` — Lab · `src/components/pages/` — páginas compostas.
- `firebase.json` — headers (CSP, cache). O `/lab` tem CSP própria com `'unsafe-eval'`, necessária para rodar as respostas dos desafios.
- `BACHARELADO_CONCLUIDO` em `portfolio.ts` — virar para `true` quando sair o resultado do bacharelado.
