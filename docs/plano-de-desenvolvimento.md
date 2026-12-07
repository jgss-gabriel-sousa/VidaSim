# Plano de Desenvolvimento — VidaSim

Este documento registra a base consolidada da **v1.0** do **VidaSim** e reserva espaço estruturado para o planejamento das próximas versões e ideias futuras.

---

## Base Consolidada — Versão 1.0 (Concluída)

A **v1.0** estabelece o núcleo completo e 100% offline do simulador de vida em Neutralinojs + JavaScript Vanilla (ES Modules):

- **Fundação Técnica:**
  - App desktop Neutralinojs (`br.vidasim.app`, `enableInspector: false` para release, `appIcon.png`).
  - Estado centralizado e 100% serializável em JSON (`gameData.js`), clamping obrigatório `0..100` (`funcs.js`), modal nativo offline (`modal.js`) e controle real de pausa (`gameTime.js`).
  - Suíte de testes automatizados com `node:test` (`tests/simulation.test.js`).
- **Core Loop de Vida Completa:**
  - Criação de personagem com nome/gerador aleatório, gênero/pronomes, origens e rolagem prévia de atributos (`personagem.js`).
  - Fases da vida (*Infância*, *Adolescência*, *Jovem Adulto*, *Adulto*, *Idoso*), envelhecimento anual, condições de morte e tela de **Resumo da Vida** com arquétipos (`lifecycle.js`).
  - Linha do tempo agrupada por idade (`#log`) e chips de modificadores ativos (`ui.js`).
- **Sistemas de Gameplay:**
  - Pontos de ação anuais (`3/ano`) e 7 atividades (`activitiesData.js`).
  - Educação formal automática (*Fundamental* → *Médio*) + 6 cursos técnicos e superiores (`educationData.js`).
  - 8 carreiras com progressão em 4 níveis (*Júnior* → *Pleno* → *Sênior* → *Diretor*), promoções, demissão e aposentadoria (`careersData.js`).
  - Economia pessoal: custo de vida anual (com apoio estudantil de 18–22 anos), bens/imóveis e investimentos (*Renda Fixa* e *Ações*) (`assetsData.js`, `systems.js`).
- **Relacionamentos e Narrativa:**
  - Família inicial, amigos, namoro, casamento, filhos e interações anuais (`relationshipsData.js`, `relationships.js`).
  - 44 eventos organizados por fase da vida (`resources/js/data/events/`) com escolhas declarativas, uso de atributos ocultos e cadeias narrativas via `flags`.
- **Persistência, UX e Conquistas:**
  - Save/Load em múltiplos slots (`autosave`, `slot1`–`slot3`) via `Neutralino.storage` com fallback `localStorage` (`storage.js`).
  - Interface responsiva em 3 colunas, 6 abas, tema claro/escuro, deltas animados e efeitos sonoros sintetizados offline via Web Audio API (`audio.js`).
  - 12 conquistas e estatísticas globais persistentes entre partidas (`achievementsData.js`, `achievements.js`).

---

## Banco de Ideias Futuras (A Preencher)

> Espaço reservado para novas mecânicas, conteúdos, melhorias de interface e expansões pós-v1.0.

- *(A definir)*

---

## Próximas Etapas (Pós-v1.0)

### Etapa 6 — *(A definir)*
**Objetivo:** *(A definir)*

#### Tasks
- [ ] *(A definir)*

---

### Etapa 7 — *(A definir)*
**Objetivo:** *(A definir)*

#### Tasks
- [ ] *(A definir)*
