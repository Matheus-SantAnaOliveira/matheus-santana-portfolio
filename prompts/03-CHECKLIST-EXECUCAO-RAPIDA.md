# Checklist de Execução Rápida no Windows

Siga esta ordem exata:

1. **Extrair este ZIP** em uma pasta limpa no seu Windows (ex.: `E:\Projetos\matheus-santana-portfolio`).
2. **Colocar suas Skills do Claude Code & Antigravity:**
   - Veja a tabela completa em `.claude/skills/MANIFEST-SKILLS.md`.
   - Solte as pastas com `SKILL.md` dentro de `.claude/skills/<nome-da-skill>/` (ou `.md` soltos de slash command em `.claude/commands/`).
   - Solte a `Extrair Design System (Antigravity)` em `.agent/skills/extrair-design-system-antigravity/`.
   - Dê duplo clique em **`7-Sincronizar-Skills.bat`** para espelhar tudo para o Google Antigravity automaticamente.
3. **Baixar os 14 componentes do Cinto de Utilidades** listados em `components-vault/MANIFEST.md` e jogar cada um na sua pasta numerada (`components-vault/01-...` até `14-...`).
4. **Colocar seus arquivos pessoais:**
   - Foto do troféu Avalia 2025 → `public/assets/images/avalia-2025.png`
   - Sua foto de perfil → `public/assets/images/avatar-matheus.jpg`
   - Seu currículo em PDF → `public/assets/cv/Curriculo-Matheus-Sant-Ana.pdf`
5. **Capturar os 3 sites automaticamente:** dê duplo clique em **`2-Capturar-Prints-Sites.bat`**.
6. **Abrir/inspecionar seus projetos locais (`E:\F1 - Programa` e `E:\Mecatron\MecatronApp`):** dê duplo clique em **`1-Abrir-Projetos-Locais.bat`** (opção `4` gera o relatório para a IA; opções `1` e `2` abrem os executáveis locais).
7. **Rodar a IA para integrar tudo:**
   - Dê duplo clique em **`5-Abrir-Claude-Code.bat`** e cole `prompts/01-PROMPT-MESTRE-CLAUDE-CODE.md`, e depois
   - Dê duplo clique em **`6-Abrir-Antigravity.bat`** e cole `prompts/02-PROMPT-MESTRE-ANTIGRAVITY.md`.
8. **Ver rodando localmente:** duplo clique em **`3-Iniciar-Dev-Local.bat`**.
9. **Publicar no Firebase Hosting (Spark):** troque `SEU-PROJETO-FIREBASE-AQUI` em `.firebaserc` e dê duplo clique em **`4-Build-e-Deploy-Firebase.bat`**.
