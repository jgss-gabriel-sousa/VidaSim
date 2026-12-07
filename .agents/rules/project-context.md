---
trigger: always_on
description: Regras de arquitetura, convenções de código e diretrizes do projeto VidaSim.
---

# VidaSim — Contexto e Regras do Projeto

## Visão Geral
**VidaSim** é um jogo desktop de simulação de vida baseado em texto e escolhas (estilo BitLife / Alter Ego), em **português brasileiro (`pt-BR`)**, construído com **Neutralinojs** + **HTML5/CSS3/JavaScript Vanilla (ES Modules)**.

## Stack e Restrições Técnicas
- **Runtime Desktop:** Neutralinojs v6.1 (`neutralino.config.json`, `documentRoot: "/resources/"`).
- **Frontend:** HTML, CSS e JavaScript puro com ES Modules (`type="module"`), sem bundler ou framework obrigatório.
- **Dependências:** Priorize funcionamento **100% offline** (evitar dependências críticas apenas via CDN).
- **Idioma:** Toda a interface, textos narrativos, nomes de atributos de domínio (`personagem`, `saude`, `felicidade`, `estresse`, `dinheiro`, `idade`) e documentação do jogo devem ser em **pt-BR**. Identificadores técnicos de infraestrutura (ex.: `updateUI`, `checkEvents`, `setFlag`) podem seguir inglês técnico consistente com o código existente.

## Estrutura de Pastas (`resources/`)
- `resources/index.html` — Estrutura principal da interface.
- `resources/styles/` — Folhas de estilo CSS (`base.css` e módulos futuros).
- `resources/js/app.js` — Ponto de entrada, ciclo anual e inicialização do Neutralino.
- `resources/js/personagem.js` — Modelo e factory/estado do personagem.
- `resources/js/events.js` — Motor de sorteio, fila e execução de eventos e modificadores.
- `resources/js/gameTime.js` — Controle de pausa/retomada do fluxo de jogo.
- `resources/js/ui.js` — Renderização da HUD, barras de status, log e modificadores.
- `resources/js/funcs.js` — Utilitários (`rand`, `clamp`, gerenciamento de `flags`).
- `resources/js/data/` — Dados declarativos do jogo (`gameData.js`, `eventsData.js`, `modifiersData.js` e futuros catálogos de carreiras, atividades, relacionamentos e conquistas).
- `docs/plano-de-desenvolvimento.md` — Roadmap oficial do jogo dividido em etapas e tasks.

## Regras de Código e Estado
1. **Estado centralizado:** Toda mutação de estado deve passar pelo objeto `game` (ou métodos/serviços dedicados de estado) e sempre atualizar a interface via `updateUI()` ao final da ação.
2. **Clamping obrigatório:** Atributos percentuais (`saude`, `felicidade`, `estresse`, `aparencia`, atributos base e ocultos na escala `0..100`) devem ser limitados entre `0` e `100` após qualquer alteração.
3. **Separação entre Flags e Modifiers:**
   - `flags` (`game.personagem.flags`): marcos permanentes ou binários de história/progresso (ex.: `concluiuEnsinoMedio`, `casado`).
   - `modifiers` (`game.modifiers`): estados temporários com duração e efeito recorrente por turno (ex.: `trabalhando`, `doente`, `estressado`).
   - Nunca verificar um modifier usando `hasFlag()` nem gravar atributos do personagem diretamente na raiz de `game` (use `game.personagem.<campo>`).
4. **Eventos declarativos:** Novos eventos com escolhas devem usar um formato estruturado de opções (`choices`) tratado pelo motor de eventos em `events.js`, evitando abrir `Swal.fire` aninhado dentro de `onTrigger`.
5. **Logs e Feedback:** Todo evento relevante ou mudança importante de estado deve registrar uma entrada legível no histórico (`#log` / `historicoEventos`) com a idade do personagem.
6. **Persistência segura:** Ao implementar Save/Load, mantenha o estado serializável em JSON puro (sem funções dentro de `game.activeEvents` ou `game.personagem`).
7. **Sem código morto de template:** Evite deixar variáveis de exemplo do template Neutralino (`TEST1`, `js.neutralino.sample`) ou `console.log` de depuração soltos em produção.

## Fluxo de Trabalho
- Consulte `docs/plano-de-desenvolvimento.md` antes de iniciar novas features para manter alinhamento com a etapa atual.
- Ao adicionar eventos ou modificadores, siga a skill `add-game-event`.
- Sempre valide sintaxe JS e fluxo no app após alterações.
