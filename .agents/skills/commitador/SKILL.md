---
name: commitador
description: >-
  Use this skill when the user asks to commit changes, organize pending git
  modifications into small atomic commits, or follow the project's short
  semantic commit message standard (Conventional Commits in pt-BR).
---

# Commitador — Commits Incrementais e Semânticos

Organiza e commita alterações pendentes no repositório em **pequenos incrementos lógicos (commits atômicos)**, utilizando títulos curtos e semânticos em `pt-BR`.

## Padrão de Mensagem (Conventional Commits)

```text
<tipo>(<escopo>): <título curto no imperativo>
```

- **Tipos permitidos:**
  - `feat`: nova funcionalidade ou conteúdo de jogo (ex.: evento, sistema, tela)
  - `fix`: correção de bug ou comportamento incorreto
  - `refactor`: reorganização de código sem alterar comportamento
  - `style`: ajustes visuais/CSS ou formatação sem mudança de lógica
  - `docs`: documentação, plano de desenvolvimento, README ou regras em `.agents/`
  - `chore`: configuração de projeto, dependências, Neutralino ou manutenção
  - `test`: criação ou ajuste de testes
  - `perf`: melhoria de desempenho
- **Escopo (opcional):** módulo afetado em minúsculas (ex.: `eventos`, `ui`, `personagem`, `estado`, `neutralino`, `agents`).
- **Regras do título:**
  - Escrito em **português (`pt-BR`)**, no **imperativo** e em **minúsculas** após os dois-pontos.
  - Curto e direto (**máximo de 50 a 72 caracteres**).
  - **Sem ponto final** no título.
  - Exemplos:
    - `fix(estado): inicializar totalDias e aplicar clamp nos atributos`
    - `feat(eventos): suportar escolhas declarativas no motor de eventos`
    - `docs: adicionar plano de desenvolvimento do jogo`
    - `chore(agents): criar regras e skills do projeto`

## Passo a Passo

1. **Inspecionar o estado atual do repositório**
   ```powershell
   git status --short
   git diff --stat
   ```
   - Caso haja erro de `dubious ownership` no Windows, informe o usuário ou verifique a configuração de `safe.directory` antes de prosseguir.

2. **Filtrar arquivos que não devem ser commitados**
   - Nunca incluir arquivos temporários, logs ou artefatos locais (`.tmp/`, `*.log`, `.storage/`, binários gerados, credenciais).

3. **Agrupar em pequenos incrementos lógicos**
   - Separe as mudanças por responsabilidade única (ex.: correção de bug separada de feature; documentação separada de código; estilos separados de lógica quando fizer sentido).
   - Evite commits gigantes com múltiplos assuntos misturados.

4. **Preparar e commitar cada incremento individualmente**
   - Adicione apenas os arquivos pertencentes ao incremento atual:
     ```powershell
     git add <caminho/arquivo1> <caminho/arquivo2>
     ```
   - Revise o que está no stage antes de commitar:
     ```powershell
     git diff --cached --stat
     ```
   - Execute o commit com título curto e semântico:
     ```powershell
     git commit -m "<tipo>(<escopo>): <título curto>"
     ```
   - Repita para o próximo incremento até que todas as mudanças desejadas estejam commitadas.

5. **Validar o resultado final**
   ```powershell
   git status --short
   git log -n 5 --oneline
   ```
   - Confirme que a árvore está limpa (ou apenas com arquivos intencionalmente não rastreados) e que os títulos seguem o padrão.

## Regras de Segurança
- **Não executar `git push`** automaticamente, a menos que o usuário peça explicitamente.
- **Não usar `git commit --amend`** nem reescrever histórico já publicado sem solicitação explícita.
- **Não commitar alterações quebradas**; se houver código alterado, valide sintaxe/execução antes de commitar.
