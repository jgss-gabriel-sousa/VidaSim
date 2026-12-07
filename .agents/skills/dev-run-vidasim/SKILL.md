---
name: dev-run-vidasim
description: >-
  Use this skill when running, testing, or verifying VidaSim locally on
  Windows using Neutralinojs or checking JavaScript modules for syntax and
  runtime errors.
---

# Executar e Validar o VidaSim

## Pré-requisitos
- Binário Neutralinojs em `bin/neutralino-win_x64.exe` ou CLI global `neu` (`@neutralinojs/neu`).
- Arquivos servidos a partir de `resources/` conforme `neutralino.config.json`.

## Como Executar Localmente
1. **Via Neutralino CLI (recomendado quando instalado):**
   ```powershell
   neu run
   ```
2. **Via binário local no Windows:**
   ```powershell
   .\bin\neutralino-win_x64.exe --load-dir-res --path=.
   ```
   *(Se o app abrir com DevTools habilitado, `enableInspector: true` em `neutralino.config.json` permite inspecionar o console diretamente.)*

## Checklist de Verificação Rápida
1. **Sintaxe JS (sem bundler):**
   Verifique se todos os arquivos em `resources/js/` são módulos ES válidos (imports com extensão `.js` explícita, sem erros de sintaxe).
2. **Console e Logs:**
   - Inspecione `neutralinojs.log` caso o processo feche inesperadamente.
   - Verifique no console do WebView se há erros `404` (ex.: imagens ausentes em `resources/img/events/`), erros de CORS ou `NaN` nos indicadores.
3. **Teste funcional mínimo:**
   - Abrir o jogo e confirmar renderização inicial de Nome, Idade, Dinheiro e barras de Saúde, Felicidade e Estresse.
   - Clicar em **Avançar 1 ano** várias vezes (0 → 25 anos) e verificar disparo de eventos, aplicação de modificadores e atualização da UI.
