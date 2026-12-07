---
name: add-game-event
description: >-
  Use this skill when adding or editing game events, narrative choices, or
  temporary modifiers in VidaSim (resources/js/data/eventsData.js and
  resources/js/data/modifiersData.js).
---

# Adicionar Evento ou Modificador no VidaSim

Use este procedimento sempre que criar novos eventos narrativos, decisões com múltiplos caminhos ou modificadores temporários no jogo.

## Passo a Passo

1. **Definir o tipo de conteúdo**
   - **Evento simples:** Dispara automaticamente com efeito imediato e mensagem ao jogador.
   - **Evento com decisão:** Apresenta 2 a 4 escolhas com consequências distintas (atributos, dinheiro, flags ou modifiers).
   - **Modificador (`modifiersData.js`):** Efeito contínuo aplicado a cada turno por `duration` turnos.

2. **Verificar pré-requisitos de estado**
   - Revise `resources/js/personagem.js` para confirmar os nomes exatos dos atributos (`saude`, `felicidade`, `estresse`, `dinheiro`, `inteligencia`, `educacaoFormal`, etc.).
   - Nunca grave propriedades do personagem na raiz de `game` — use sempre `game.personagem.<propriedade>`.
   - Diferencie `hasFlag("...")` (marcos de história) de `Boolean(game.modifiers["..."])` (estados temporários ativos).

3. **Cadastrar o evento em `resources/js/data/eventsData.js`**
   - Use chave única em `camelCase` (ex.: `primeiroEmprego`, `criseDeEstresse`).
   - Inclua:
     - `title`: Título curto em `pt-BR`.
     - `message`: Texto narrativo claro em `pt-BR`.
     - `rareness`: Inteiro `>= 0` (quanto maior, mais raro; `0` = sempre que a condição for satisfeita).
     - `condition`: Função pura retornando `boolean` (verifique faixa etária, flags ou atributos para evitar repetição indesejada).
     - `onTrigger` ou `choices`: Aplique efeitos respeitando limites `0..100` nos atributos percentuais.
     - `modifier` (opcional): Chave existente em `modifiersData.js`.
   - **Atenção:** Não chame `Swal.fire()` dentro de `onTrigger` enquanto `exibirProximoEvento()` também dispara um modal; prefira o sistema de opções do motor de eventos.

4. **Cadastrar modificador (se aplicável) em `resources/js/data/modifiersData.js`**
   - Defina `duration` (número de anos/turnos) e `effect()` (mutação segura por turno).
   - Opcionalmente inclua `name` e `description` para exibição futura na HUD de modificadores.

5. **Validação**
   - Verifique se todas as referências de `modifier` existem em `modifiersData.js`.
   - Verifique se imagens referenciadas (caso usadas) existem em `resources/img/events/` ou possuem fallback seguro.
   - Teste o avanço de idade até disparar o evento e confirme que:
     - O evento não entra em loop infinito a cada ano.
     - A UI (`updateUI`) reflete imediatamente os novos valores.
     - Nenhum valor fica `NaN`, `undefined` ou fora do intervalo esperado.
