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

## Banco de Ideias Futuras

> Ideias registradas para as próximas versões pós-v1.0.

- **Sistema de Necessidades:**
  - **Conforto:** define o padrão mínimo para a pessoa ser feliz com seu custo de vida; pode ser ajustado, porém reduzir o padrão de conforto é mais demorado (adaptação gradual).
  - **Energia:** substitui a mecânica fixa de pontos de ação por ano (`3/ano`), com cada ação consumindo um custo próprio de energia.
  - **Diversão:** necessidade de lazer; quando fica baixa, pode provocar o modificador **Monotonia**.
  - **Social:** necessidade de convívio; quando fica baixa, pode provocar o modificador **Solidão**.
- **Menu de Ações Dinâmico e Novas Faixas Etárias:**
  - Ampliar as faixas etárias do ciclo de vida: **Infância (0–11)**, **Adolescência (12–17)**, **Jovem Adulto (18–29)**, **Adulto (30–40)**, **Meia Idade (41–65)**, **Idoso (66–74)**, **Ancião (75–89)** e **Velhice Extrema (90+)**.
  - Criar novos eventos e ações específicas para cada faixa etária.
  - Exibir na interface **somente as ações disponíveis** para o personagem naquele momento (ocultando ações bloqueadas por idade ou contexto).
- **Trade-offs e Impactos Negativos nas Ações:**
  - Revisar todas as ações para incluir impactos negativos diretos (contrapartidas realistas) e impactos negativos condicionais baseados no estado do personagem (ex.: *"Chá com a Família"* gera efeito negativo se a relação com a família for ruim).
- **Reestruturação Profunda de Carreiras:**
  - Eventos de carreira com dilemas e acontecimentos que influenciam diretamente o desempenho no trabalho.
  - Sistema de **objetivos e metas** exigidos pelo cargo.
  - Sistema de **habilidades** exigidas por cada nível da carreira (sem a habilidade necessária, o desempenho estagna; em cargos mais elevados, reduz e gera risco de demissão).
  - Nível de **Coleguismo** no trabalho, com carreiras que exigem mais coleguismo para evoluir.
  - Seletor de **Empenho no Trabalho** na tela da carreira atual, incluindo opções especiais dependendo da carreira.
- **Árvore Hierárquica de Interações Sociais (Estilo The Sims):**
  - Ao clicar em um personagem na tela de Relacionamentos, abrir uma janela contextual com árvore hierárquica de ações organizadas por categorias (**Amigáveis**, **Românticas**, **Engraçadas**, **Hostis** e **Especiais**).
  - Permitir desenvolver diferentes tipos de relacionamentos e múltiplos indicadores, com consequências positivas ou negativas para cada interação.
- **Eventos Inesperados em Interações Sociais e Situações do Dia a Dia:**
  - Disparar acontecimentos inesperados durante interações sociais e situações cotidianas (ex.: convite de festa, proposta de emprego por indicação, eletrodoméstico quebrado, discussão com vizinho, familiar precisando de ajuda, herança).
  - Considerar o estado atual do mundo e da relação, incluindo dilemas com escolhas relevantes.
- **Log Individual por Pessoa e Seção de Falecidos (Memorial):**
  - Registrar um histórico próprio de ações, eventos e marcos vividos com cada pessoa.
  - Criar uma seção dedicada aos **Falecidos** na tela de Relacionamentos permitindo abrir e recordar o log completo de memórias com aquela pessoa.
- **Legado e Continuidade Geracional (Descendentes):**
  - Ao morrer, permitir continuar a jogatina assumindo um dos descendentes vivos (filhos), herdando parte do patrimônio/bens, mantendo o sobrenome, preservando o personagem anterior no Memorial e acumulando gerações na mesma linhagem.
- **Origem Regional (Brasil) e Renda Familiar Inicial:**
  - Na criação de personagem, escolher a **renda inicial da família** e o **local de nascimento** (cidades/regiões do Brasil).
  - Adaptar nomes de bairros, comida favorita, oportunidades de emprego, bens, ações, eventos e gírias nas falas conforme o local de nascimento.
  - Incluir **faculdades/universidades por região**, possibilidade de **mudar de cidade** no Brasil e opção de **morar fora do Brasil** (com elementos neutros nesta versão).
- **Traços de Personalidade e Aspirações de Vida:**
  - Traços marcantes que alteram o ritmo das necessidades e desbloqueiam respostas exclusivas, além de Aspirações de Vida com metas em etapas e recompensas permanentes.
- **Animais de Estimação (Pets):**
  - Adoção/compra de pets com nome, idade, saúde, afinidade, ações dedicadas, combate à solidão/estresse e despedida no Memorial.
- **Saúde Detalhada, Doenças e Hábitos/Vícios:**
  - Condições médicas específicas com tratamentos (remédio, terapia, fisioterapia, cirurgia) e hábitos/vícios que exigem esforço para superar.
- **Empreendedorismo e Negócio Próprio:**
  - Abertura e gestão de empresa própria (caixa, risco, crises, expansão) com possibilidade de transferência por herança aos descendentes.
- **Fama, Redes Sociais e Rota de Risco/Crime:**
  - Perfil de mídia social (seguidores, postagens, patrocínios, cancelamentos) e atividades ilegais/arriscadas com risco de multa, processo, prisão e impacto na carreira.

---

## Próximas Etapas — Nova Versão (v2.0)

### Etapa 1 — Sistema de Necessidades (Conforto, Energia, Diversão e Social)
**Objetivo:** Substituir o limite fixo de ações por uma gestão orgânica de **Energia** e introduzir necessidades dinâmicas (**Conforto**, **Diversão** e **Social**) integradas à felicidade, custo de vida e modificadores.

#### Tasks
- [x] **1.1 Modelo de Dados e Clamping das Necessidades**
  - Adicionar `energia`, `diversao`, `social`, `confortoAtual` e `confortoEsperado` (todos `0..100`, serializáveis em JSON) em `personagem.js` e `ATRIBUTOS_PERCENTUAIS` em `funcs.js`.
  - Atualizar `SAVE_VERSION` para `2` em `gameData.js` (sem necessidade de retrocompatibilidade com saves da v1.0).
- [x] **1.2 Energia (Substituindo Pontos de Ação)**
  - Remover a mecânica de `acoesRestantes / maxAcoesAno` e definir custos de `energia` individuais para atividades, interações sociais e ações de carreira (ex.: 10 a 35 de energia).
  - Recarregar `energia` na virada de ano considerando `saude`, `vitalidade`, `idade` e modificadores (ex.: `esgotado` reduz recuperação), além de permitir recuperação parcial via descanso.
- [x] **1.3 Conforto e Inércia de Padrão de Vida**
  - Criar níveis/alvos de padrão de vida configuráveis pelo jogador (impactando o custo de vida anual) + influência de bens/moradia própria no `confortoAtual`.
  - Implementar adaptação assimétrica: subir `confortoEsperado` ocorre rápido ao elevar o estilo de vida, mas reduzir `confortoEsperado` exige adaptação gradual ao longo de vários anos; enquanto `confortoAtual < confortoEsperado`, aplicar penalidade anual de `felicidade` e `estresse`.
- [x] **1.4 Diversão, Social e Modificadores (`monotonia` e `solidao`)**
  - Adicionar os modificadores `monotonia` e `solidao` em `modifiersData.js`.
  - Aplicar decaimento anual natural de `diversao` e `social` (ajustado por trabalho/estudo e interações realizadas), disparando `monotonia` quando `diversao` ficar baixa e `solidao` quando `social` ficar baixa.
  - Conectar atividades (*Sair com Amigos*, *Descansar*, etc.) e interações da aba **Relações** à recuperação de `diversao` e `social`.
- [x] **1.5 Atualização da HUD, Eventos e Testes**
  - Exibir barras de **Energia**, **Diversão**, **Social** e indicador de **Conforto** (com seletor de padrão de vida na aba Finanças/Perfil) em `index.html`, `ui.js` e `base.css`, com deltas animados.
  - Atualizar custos/rótulos dos botões de ação para mostrar custo em Energia (ex.: `-20 Energia`).
  - Cobrir todas as novas necessidades, inércia de conforto e modificadores `monotonia`/`solidao` em `tests/simulation.test.js`.

---

### Etapa 2 — Novas Faixas Etárias, Eventos e Menu de Ações Dinâmico
**Objetivo:** Expandir o ciclo de vida com novas faixas etárias detalhadas, criar eventos e ações específicas para cada fase e exibir no menu apenas as ações efetivamente disponíveis para a idade e situação atual do personagem.

#### Tasks
- [ ] **2.1 Novas Faixas Etárias e Curva de Envelhecimento (`lifecycle.js`)**
  - Atualizar `FASES_DA_VIDA` para:
    - **Infância** (`0–11`)
    - **Adolescência** (`12–17`)
    - **Jovem Adulto** (`18–29`)
    - **Adulto** (`30–40`)
    - **Meia Idade** (`41–65`)
    - **Idoso** (`66–74`)
    - **Ancião** (`75–89`)
    - **Velhice Extrema** (`90+`)
  - Ajustar `aplicarEnvelhecimentoAnual()` e a recuperação de `energia` para refletir o ritmo físico, mental e de sabedoria de cada nova faixa etária.
- [ ] **2.2 Exibição Filtrada de Ações Disponíveis (`ui.js`)**
  - Atualizar `renderPainelAtividades()` para renderizar **somente** as ações cujo `disponivel()` seja verdadeiro (ocultando ações de outras faixas etárias ou contextos indisponíveis).
  - Organizar as ações exibidas de forma clara (por categoria: *Lazer*, *Saúde*, *Desenvolvimento*, *Social*, *Renda*).
- [ ] **2.3 Expansão do Catálogo de Ações por Faixa Etária (`activitiesData.js`)**
  - **Infância (`0–5` / `6–11`):** *Brincar com Brinquedos*, *Tirar Soneca*, *Ouvir Histórias*, *Brincar no Parque*, *Jogar Videogame*, *Ler / Desenhar*, *Estudar*, *Praticar Esporte*, *Ir ao Pediatra/Médico*.
  - **Adolescência (`12–17`):** *Estudar*, *Sair com Amigos*, *Academia / Esporte*, *Videogame / Hobby Criativo*, *Fazer Bico*, *Descansar / Meditar*, *Ir ao Médico*.
  - **Jovem Adulto (`18–29`):** *Trabalhar Extra*, *Aprimoramento / Curso*, *Academia*, *Sair com Amigos / Festa*, *Cinema / Passeio*, *Terapia / Meditar*, *Apostar na Loteria*, *Ir ao Médico*.
  - **Adulto (`30–40`):** *Networking / Mentoria*, *Trabalhar Extra*, *Academia*, *Viagem Curta / Lazer*, *Voluntariado*, *Terapia / Meditar*, *Check-up Médico*, *Apostar na Loteria*.
  - **Meia Idade (`41–65`):** *Planejamento Financeiro / Aposentadoria*, *Check-up Preventivo*, *Hobby / Gastronomia*, *Caminhada / Pilates*, *Voluntariado*, *Viagem de Descanso*, *Terapia / Meditar*.
  - **Idoso (`66–74`):** *Caminhada no Parque*, *Clube de Convivência*, *Jardinagem / Leitura*, *Viagem Cultural*, *Check-up Geriátrico*, *Descansar*.
  - **Ancião (`75–89`):** *Contar Histórias / Memórias*, *Caminhada Leve*, *Palavras Cruzadas / Leitura*, *Fisioterapia*, *Chá com a Família*, *Descanso Prolongado*.
  - **Velhice Extrema (`90+`):** *Compartilhar Sabedoria*, *Ouvir Música Clássica / Rádio*, *Cuidados Médicos Especiais*, *Soneca Revigorante*, *Receber Visitas*.
  - Calibrar custo de `energia`, custo financeiro e impactos em `diversao`, `social`, `saude`, `estresse` e atributos para cada ação.
- [ ] **2.4 Novos Eventos para Cada Nova Faixa Etária (`resources/js/data/events/`)**
  - Criar eventos específicos para **Jovem Adulto**, **Adulto (30–40)**, **Meia Idade (41–65)** (ex.: crise da meia-idade, transição de carreira, cuidados com pais idosos, saúde preventiva), **Idoso (66–74)**, **Ancião (75–89)** (ex.: bodas, netos, legado familiar, adaptação da rotina) e **Velhice Extrema (90+)** (ex.: entrevista local, celebração de longevidade, carta para futuras gerações).
  - Integrar os novos módulos em `eventsData.js` mantendo validação de condições, modificadores e cadeias narrativas.
- [ ] **2.5 Testes das Faixas Etárias, Ações e Eventos**
  - Atualizar `tests/simulation.test.js` para cobrir todas as 8 faixas etárias em `obterFaseDaVida()`, a filtragem de ações por idade (`0, 8, 15, 24, 35, 52, 70, 82, 95`) e a integridade de todos os novos eventos.

---

### Etapa 3 — Trade-offs e Impactos Negativos Condicionais nas Ações
**Objetivo:** Revisar integralmente todas as ações do jogo para adicionar contrapartidas realistas (impactos negativos diretos) e consequências negativas condicionais ligadas aos relacionamentos, saúde, estresse e personalidade do personagem.

#### Tasks
- [ ] **3.1 Auditoria de Trade-offs Diretos no Catálogo (`activitiesData.js`)**
  - Revisar cada ação existente e nova para definir contrapartidas equilibradas (ex.: *Estudar* e *Trabalhar Extra* reduzem `diversao` e aumentam `estresse`; *Videogame* em excesso/sozinho reduz `social` ou `saude`; *Festa/Happy Hour* impacta `saude` e dinheiro; *Descanso Prolongado* reduz `diversao` ou `social` se repetido).
- [ ] **3.2 Impactos Negativos Condicionais por Contexto**
  - Implementar checagens condicionais dentro das ações:
    - **Relação Familiar Ruim (`< 40`):** ações familiares (como *Chá com a Família* e *Receber Visitas*) causam impacto negativo (`-felicidade`, `+estresse`, log narrativo de tensão/desentendimento) em vez de bônus.
    - **Saúde Crítica / Estresse Extremo:** atividades físicas (*Academia*, *Esporte*) com `saude <= 30` podem causar lesão/fadiga; atividades intelectuais/profissionais com `estresse >= 80` podem resultar em desgaste e queda de felicidade.
    - **Contexto Financeiro / Social:** ações como *Apostar na Loteria* com saldo baixo ou *Networking* sob alto estresse podem gerar arrependimento/frustração.
- [ ] **3.3 Feedback Narrativo e Visual de Contrapartidas (`ui.js`)**
  - Garantir que logs de ações reflitam claramente se o resultado foi positivo, neutro ou negativo (`tipo: "negativo"`, com som correspondente).
  - Atualizar descrições nos cards das ações para indicar os principais ganhos e contrapartidas/riscos.
- [ ] **3.4 Testes de Trade-offs e Condições Negativas**
  - Adicionar testes em `tests/simulation.test.js` validando o comportamento condicional (ex.: *Chá com a Família* com afinidade alta vs. afinidade baixa, esforço físico com saúde crítica e contrapartidas diretas).

---

### Etapa 4 — Reestruturação Profunda de Carreiras (Desempenho, Habilidades, Metas, Coleguismo e Empenho)
**Objetivo:** Transformar a progressão profissional em um sistema estratégico completo com habilidades exigidas por nível, metas de trabalho, coleguismo, opções de empenho (padrão e exclusivas por carreira) e eventos corporativos com dilemas.

#### Tasks
- [ ] **4.1 Modelo Expandido de Carreira e Habilidades (`personagem.js`, `careersData.js`)**
  - Adicionar `habilidades` ao personagem (ex.: `tecnica`, `comunicacao`, `lideranca`, `gestao`, `criatividade`, `vendas`, `juridico`, `clinica`, escala `0..100`).
  - Expandir `personagem.carreira` com `desempenho` (`0..100`), `coleguismo` (`0..100`), `empenho` (postura ativa) e `metaAtual` (objetivo, requisito, progresso e prazo).
  - Atualizar `careersData.js` definindo para cada carreira: habilidades exigidas por nível (*Júnior* → *Diretor*), peso/exigência de **Coleguismo** e opções especiais de **Empenho**.
- [ ] **4.2 Habilidades por Nível, Estagnação e Risco de Demissão (`systems.js`)**
  - Avaliar anualmente as habilidades do personagem frente às exigidas pelo nível atual:
    - Em níveis iniciais, habilidade insuficiente **estagna o desempenho** (travando a evolução).
    - Em cargos mais elevados (*Sênior* / *Diretor*), habilidade insuficiente **reduz o desempenho** a cada ano.
  - Implementar risco crescente de **demissão involuntária** quando o `desempenho` ficar crítico (com alerta prévio no log).
- [ ] **4.3 Coleguismo e Metas / Objetivos do Trabalho**
  - Integrar **Coleguismo** ao cálculo anual de desempenho e elegibilidade de promoção (com carreiras mais colaborativas exigindo coleguismo mais alto).
  - Criar sistema de **Metas de Trabalho** periódicas (ex.: entregar projeto, bater meta, desenvolver habilidade, elevar coleguismo) com recompensa de desempenho/bônus ao cumprir e penalidade ao falhar no prazo.
- [ ] **4.4 Seletor de Empenho no Trabalho (Padrão e Especiais por Carreira)**
  - Permitir escolher a postura de empenho anual na carreira atual:
    - **Padrão:** *Trabalhar Duro* (+desempenho, +estresse, -diversão), *Ritmo Equilibrado*, *Relaxar* (-estresse, -desempenho), *Socializar com Colegas* (+coleguismo, +social), *Focar em Aprender* (+habilidades da carreira).
    - **Especiais por Carreira:** opções exclusivas conforme a profissão (ex.: *Plantões Extras* para Médico, *Arquitetura / Open Source* para Desenvolvedor, *Captar Clientes* para Advogado/Negócios, *Portfólio Autoral* para Designer, *Rotas Expressas* para Entregador).
- [ ] **4.5 Eventos de Carreira com Dilemas (`resources/js/data/events/careerEvents.js`)**
  - Criar eventos profissionais com escolhas e dilemas que alteram diretamente `desempenho`, `coleguismo`, `estresse`, `etica` e chances de promoção/demissão.
- [ ] **4.6 Interface da Carreira e Testes**
  - Atualizar a aba **Carreira** em `ui.js` exibindo barras de **Desempenho** e **Coleguismo**, comparativo de **Habilidades Exigidas vs. Atuais**, **Meta Atual** e seletor de **Empenho** (com opções especiais).
  - Cobrir habilidades, estagnação/queda de desempenho, demissão, coleguismo, metas e empenho em `tests/simulation.test.js`.

---

### Etapa 5 — Árvore Hierárquica de Interações Sociais (Estilo The Sims)
**Objetivo:** Ampliar profundamente as interações sociais com uma janela contextual hierárquica ao clicar em cada personagem, permitindo desenvolver diferentes tipos de relacionamentos e consequências dinâmicas positivas ou negativas.

#### Tasks
- [ ] **5.1 Modelo Expandido de Relacionamentos e Indicadores (`relationshipsData.js`, `relationships.js`)**
  - Expandir cada NPC com múltiplos indicadores (`afinidade`/amizade, `romance`, `respeito`, `0..100`), classificação dinâmica de vínculo (ex.: *Conhecido*, *Amigo*, *Melhor Amigo*, *Rival*, *Inimigo*, *Interesse Amoroso*, *Namorado(a)*, *Cônjuge*) e memória de eventos/ocorrências recentes com aquele NPC.
- [ ] **5.2 Catálogo Hierárquico de Interações Sociais (`relationshipsData.js`)**
  - Estruturar árvore em 5 categorias principais com subações contextualizadas:
    - **Amigáveis:** *Conversar*, *Elogiar*, *Contar Piadas*, *Compartilhar Experiências*, *Dar Presente*.
    - **Românticas:** *Flertar*, *Demonstrar Afeto*, *Convidar para Sair* (restritas por idade e vínculos não-familiares).
    - **Engraçadas:** *Fazer Brincadeiras*, *Contar Histórias*, *Divertir*.
    - **Hostis:** *Insultar*, *Provocar*, *Discutir*, *Ameaçar*.
    - **Especiais:** ações condicionadas à personalidade (`carisma`, `etica`, `rebeldia`, `sabedoria`, `fama`), nível de relacionamento ou acontecimentos anteriores (ex.: *Pedir Desculpas*, *Desabafar*, *Aconselhar*, *Reconciliar*).
- [ ] **5.3 Resolução Contextual de Consequências (`relationships.js`)**
  - Implementar cálculo de sucesso/receptividade baseado nos indicadores do NPC, personalidade do personagem e histórico recente, gerando consequências positivas ou negativas.
  - Integrar custos de `energia`/dinheiro e impactos em `social`, `diversao`, `felicidade`, `estresse` e indicadores do NPC, com evolução automática do tipo de relacionamento.
- [ ] **5.4 Janela Contextual Hierárquica na UI (`index.html`, `base.css`, `ui.js`, `app.js`)**
  - Ao clicar em um personagem na aba **Relações**, abrir uma janela contextual dedicada exibindo os indicadores do NPC e a navegação hierárquica: **Categorias → Subações disponíveis** (inspirada na roda de interações do *The Sims*).
- [ ] **5.5 Testes da Árvore Social (`tests/simulation.test.js`)**
  - Testar interações das 5 categorias, resultados positivos/negativos, transição de tipos de vínculo, restrições de ações românticas e desbloqueio de ações especiais.

---

### Etapa 6 — Eventos Dinâmicos em Interações Sociais e Situações Inesperadas
**Objetivo:** Gerar situações inesperadas durante interações sociais e acontecimentos do cotidiano, levando em conta o estado atual do mundo e das relações, com dilemas que produzem consequências reais.

#### Tasks
- [ ] **6.1 Suporte a Eventos Reativos e Cooldown (`events.js`, `relationships.js`)**
  - Criar gatilho de eventos contextuais em `events.js` (disparados com chance controlada após interações sociais ou ações, sem depender apenas da virada de ano) com cooldown para manter equilíbrio de ritmo.
  - Permitir passar contexto do NPC envolvido (`npc`) para personalizar títulos, mensagens e efeitos.
- [ ] **6.2 Catálogo de Situações Inesperadas e Dilemas (`resources/js/data/events/socialDynamicEvents.js`)**
  - Implementar eventos dinâmicos que avaliam estado do mundo (finanças, moradia, carreira, conforto) e da relação (afinidade, respeito, tipo de vínculo):
    - *Amigo convida para uma festa* (dilema envolvendo energia, dinheiro, diversão, social e afinidade).
    - *Proposta de emprego via indicação* (condicionada a contatos com alto respeito/afinidade e situação de carreira).
    - *Eletrodoméstico quebra em casa* (considera moradia/padrão de vida — dilema entre conserto caro, improviso arriscado ou perda de conforto).
    - *Vizinho inicia uma discussão* (dilema entre diálogo, confronto ou ignorar).
    - *Familiar precisa de ajuda* (dilema financeiro/emocional considerando relação familiar e recursos).
    - *Herança / presente inesperado* (com dilema de uso ou partilha familiar).
- [ ] **6.3 Consequências Integradas ao NPC e Memória de Relacionamento**
  - Registrar consequências diretamente nos indicadores e na memória do NPC envolvido (alimentando ações *Especiais* da Etapa 5, como reconciliação ou gratidão) e no estado do personagem.
- [ ] **6.4 Testes de Eventos Inesperados (`tests/simulation.test.js`)**
  - Validar filtragem por estado do mundo e relação, execução de escolhas/dilemas, atualização do NPC e respeito ao cooldown.

---

### Etapa 7 — Log Individual por Pessoa e Seção de Falecidos (Memorial)
**Objetivo:** Permitir que cada relacionamento acumule seu próprio histórico de memórias e preservar os entes falecidos em uma seção dedicada para recordação.

#### Tasks
- [ ] **7.1 Histórico Individual e Dados de Falecimento por NPC (`relationshipsData.js`, `relationships.js`)**
  - Adicionar `historico: []` (`{ idadePersonagem, idadeNpc, texto, tipo }`) e `idadeFalecimento` em cada NPC (100% serializável em JSON).
  - Registrar automaticamente no `historico` do NPC todas as interações sociais, eventos dinâmicos compartilhados e grandes marcos (namoro, casamento, nascimento, reconciliação, falecimento).
- [ ] **7.2 Aba/Seção de Histórico na Janela do Personagem (`ui.js`, `index.html`, `base.css`)**
  - Exibir na janela contextual de cada NPC a linha do tempo de todas as ações e acontecimentos vividos juntos.
- [ ] **7.3 Seção de Falecidos (Memorial) na Aba Relações (`ui.js`, `base.css`)**
  - Adicionar a seção **"Em Memória (Falecidos)"** na aba **Relações**, listando os NPCs com `vivo: false`, vínculo e idade ao falecer.
  - Ao clicar em um falecido, abrir a janela em modo memorial exibindo o perfil e o log completo de recordações com aquela pessoa.
- [ ] **7.4 Testes de Memórias e Memorial (`tests/simulation.test.js`)**
  - Validar gravação no `historico` individual, preservação após falecimento e persistência no Save/Load.

---

### Etapa 8 — Legado e Continuidade Geracional (Jogar com Descendentes)
**Objetivo:** Permitir que o jogador continue sua linhagem assumindo um dos filhos/descendentes após a morte do personagem atual, com herança, reconstrução da árvore familiar e histórico geracional.

#### Tasks
- [ ] **8.1 Controle de Geração e Histórico de Linhagem (`gameData.js`, `personagem.js`)**
  - Adicionar `geracao: 1` e `arvoreLinhagem: []` (resumo serializável de cada ancestral jogado) no estado global `game` e exibir a geração atual na HUD.
- [ ] **8.2 Escolha de Herdeiro na Tela de Fim de Vida (`index.html`, `ui.js`, `app.js`)**
  - Quando o personagem morrer deixando filhos vivos, exibir na tela `#gameover-screen` a lista de descendentes elegíveis com o botão **"Continuar com este Descendente"**, mantendo também a opção **"Iniciar Nova Linhagem"**.
- [ ] **8.3 Transição de Geração, Herança e Reconstrução Familiar (`legacy.js`, `relationships.js`)**
  - Promover o descendente escolhido para personagem jogável preservando sua idade atual, nome, educação compatível com a idade e atributos parcialmente influenciados pelos pais.
  - Transferir herança financeira/bens (dividida entre os herdeiros vivos) com registro de marco no log.
  - Reconstruir `relacionamentos` sob o ponto de vista do herdeiro: o personagem anterior vai para **Em Memória (Falecidos)** preservando o log vivido com o filho, o cônjuge vira pai/mãe e os outros filhos viram **Irmãos**.
- [ ] **8.4 Conquistas Geracionais e Testes (`achievementsData.js`, `tests/simulation.test.js`)**
  - Adicionar conquistas de legado (ex.: *Nova Geração*, *Dinastia* na 3ª geração).
  - Validar em `tests/simulation.test.js` a continuidade com descendente, cálculo de herança, reconstrução de parentes/memorial e serialização no Save/Load.

---

### Etapa 9 — Origem Regional (Brasil), Faculdades Locais, Mudança de Cidade e Renda Familiar
**Objetivo:** Enriquecer a identidade e a rejogabilidade desde o nascimento com escolha de renda familiar inicial e cidade brasileira, influenciando bairros, comida favorita, gírias, universidades locais, oportunidades de emprego, bens, ações e eventos — além de permitir mudar de cidade ou morar fora do Brasil.

#### Tasks
- [ ] **9.1 Catálogo de Locais do Brasil, Exterior Neutro e Renda Familiar (`resources/js/data/regionsData.js`)**
  - Definir perfis de **Renda Inicial da Família** (*Baixa Renda*, *Classe Média*, *Classe Média Alta*, *Família Rica* + *Aleatório*) influenciando `confortoAtual`, `confortoEsperado`, apoio financeiro/estudantil e mesada.
  - Criar catálogo de cidades brasileiras representativas das 5 regiões (ex.: *São Paulo*, *Rio de Janeiro*, *Belo Horizonte*, *Salvador*, *Recife*, *Curitiba*, *Porto Alegre*, *Manaus*, *Belém*, *Brasília/Goiânia*), cada uma com `bairros`, `comidasFavoritas`, `girias`, `faculdades` (públicas e privadas locais), `multiplicadorCustoDeVida` e `setoresFortes`.
  - Incluir destino **Exterior (Fora do Brasil)** com configuração neutra (sem detalhamento regional de gírias/bairros/comidas nesta versão, mas com custo de vida e salários próprios).
- [ ] **9.2 Tela de Criação e Perfil Expandidos (`index.html`, `personagem.js`, `app.js`, `ui.js`)**
  - Adicionar seletores de **Local de Nascimento** e **Renda Inicial da Família** (com opção aleatória) na tela `#creation-screen`.
  - Salvar `localNascimento`, `cidadeAtual`, `bairro`, `comidaFavorita` e `rendaFamiliar` no personagem e exibir na aba **Perfil**.
- [ ] **9.3 Faculdades Regionais, Mudança de Cidade e Emigração (`systems.js`, `educationData.js`, `ui.js`)**
  - Integrar **faculdades da cidade atual** na aba **Educação** (ex.: universidades públicas com maior exigência acadêmica e custo zero vs. privadas com mensalidade), influenciando currículo e prestígio.
  - Adicionar opção de **Mudar de Cidade** (ou **Morar Fora do Brasil**) na vida adulta, com custo de mudança, atualização de `cidadeAtual`/`bairro`/custo de vida, encerramento opcional de emprego presencial e impacto inicial em `estresse` e `social` (distância da família/amigos).
- [ ] **9.4 Integração Regional em Empregos, Bens, Ações, Eventos e Falas**
  - **Carreiras e Economia (`systems.js`):** ajustar custo de vida regional e oportunidades/bônus salariais conforme os `setoresFortes` da `cidadeAtual` (ou perfil neutro no exterior).
  - **Ações e Bens (`activitiesData.js`, `assetsData.js`):** adicionar ações regionais (ex.: comer prato típico do bairro, lazer cultural/praia/parque local) e nomes de bens/imóveis ligados ao bairro (desativando especificidades brasileiras quando estiver no exterior).
  - **Eventos e Gírias (`events/`, `relationships.js`):** criar eventos culturais/regionais e incorporar gírias locais, bairro e comida favorita nas falas dos NPCs e logs narrativos.
- [ ] **9.5 Testes de Origem Regional, Faculdades e Mudança de Cidade (`tests/simulation.test.js`)**
  - Validar criação com cidade + renda familiar, matrícula em faculdade regional, mudança entre cidades brasileiras, emigração para o exterior neutro, impacto econômico/conforto e serialização no Save/Load.

---

### Etapa 10 — Traços de Personalidade e Aspirações de Vida
**Objetivo:** Dar identidade comportamental única a cada personagem por meio de traços que alteram o ritmo das necessidades e aspirações de longo prazo com recompensas permanentes.

#### Tasks
- [ ] **10.1 Catálogo de Traços e Aspirações (`resources/js/data/traitsData.js`)**
  - Criar traços marcantes (ex.: *Introvertido*, *Festeiro*, *Econômico*, *Ambicioso*, *Empático*, *Perfeccionista*, *Aventureiro*) com modificadores claros sobre decaimento/ganho de `energia`, `social`, `diversao`, `conforto` e `estresse`.
  - Criar **Aspirações de Vida** (ex.: *Império Financeiro*, *Família Unida*, *Mente Brilhante*, *Estrela Popular*, *Vida Equilibrada*) com marcos em etapas e bônus permanentes ao concluir.
- [ ] **10.2 Integração na Criação, Necessidades e Eventos (`personagem.js`, `systems.js`, `events/`)**
  - Permitir escolher/sortear traços e aspiração na criação (ou definir ao atingir a adolescência/vida adulta) e aplicá-los nos cálculos de necessidades, ações sociais *Especiais* e eventos.
- [ ] **10.3 Interface e Testes (`ui.js`, `tests/simulation.test.js`)**
  - Exibir traços e progresso da aspiração na aba **Perfil** e cobrir efeitos de traços e conclusão de aspirações nos testes automatizados.

---

### Etapa 11 — Animais de Estimação (Pets)
**Objetivo:** Adicionar pets adotáveis ou compráveis com vínculo próprio, cuidados, impacto positivo nas necessidades emocionais e integração com o Memorial.

#### Tasks
- [ ] **11.1 Modelo e Catálogo de Pets (`resources/js/data/petsData.js`, `personagem.js`)**
  - Criar espécies/tipos de pets (cachorro, gato, pássaro, etc.) com nome, idade, expectativa de vida, `saude`, `afinidade`, custo de adoção/compra e custo anual de cuidados.
- [ ] **11.2 Ações de Cuidado, Envelhecimento e Memorial (`pets.js`, `relationships.js`)**
  - Implementar ações (*Passear*, *Brincar*, *Dar Carinho*, *Levar ao Veterinário*) com custo de `energia` e forte recuperação de `felicidade`, `diversao`, `social` e redução de `estresse`/`solidao`.
  - Envelhecimento anual dos pets e registro no **Memorial (Falecidos)** quando falecerem.
- [ ] **11.3 Interface e Testes (`ui.js`, `tests/simulation.test.js`)**
  - Exibir pets na aba **Relações** (ou seção dedicada dentro dela) e cobrir adoção, cuidados, custo anual e falecimento nos testes.

---

### Etapa 12 — Saúde Detalhada, Doenças e Hábitos/Vícios
**Objetivo:** Expandir a dimensão de saúde para além da barra percentual, introduzindo condições médicas tratáveis e hábitos/vícios decorrentes do estilo de vida.

#### Tasks
- [ ] **12.1 Catálogo de Condições Médicas e Hábitos (`resources/js/data/healthData.js`)**
  - Criar doenças/condições (ex.: *Insônia*, *Ansiedade*, *Lesão Muscular*, *Pressão Alta*, *Gripe Forte*) com sintomas anuais (impacto em `energia`, `saude`, `estresse`) e opções de tratamento (*Medicação*, *Terapia*, *Fisioterapia*, *Cirurgia*).
  - Criar hábitos/vícios (ex.: *Workaholic / Excesso de Trabalho*, *Apostas*, *Sedentarismo*) acionados por comportamentos repetitivos, com programas de recuperação.
- [ ] **12.2 Motor de Diagnóstico e Tratamento (`health.js`, `systems.js`)**
  - Processar surgimento contextual (estresse alto, saúde baixa, idade, escolhas arriscadas), evolução anual e chance de cura conforme o tratamento escolhido.
- [ ] **12.3 Interface de Saúde e Testes (`ui.js`, `tests/simulation.test.js`)**
  - Exibir condições ativas e botões de tratamento na interface (com custo financeiro e de energia) e cobrir diagnóstico, tratamento e cura nos testes.

---

### Etapa 13 — Empreendedorismo e Negócio Próprio
**Objetivo:** Permitir que o jogador abra, gerencie e expanda seu próprio negócio como alternativa (ou evolução) às carreiras tradicionais, podendo passá-lo como herança.

#### Tasks
- [ ] **13.1 Catálogo e Modelo de Negócios (`resources/js/data/businessData.js`, `personagem.js`)**
  - Criar tipos de negócios (ex.: *Cafeteria/Padaria de Bairro*, *Estúdio Criativo*, *Consultoria*, *Startup de Tecnologia*, *Loja Local*) com capital inicial, custo operacional, equipe, reputação e potencial de lucro/risco.
- [ ] **13.2 Gestão Anual, Decisões e Herança (`business.js`, `legacy.js`)**
  - Implementar decisões de gestão (investir em marketing, contratar/treinar equipe, expandir, vender empresa), eventos de crise/oportunidade empresarial e transferência da empresa para o herdeiro na **Etapa 8**.
- [ ] **13.3 Interface Empresarial e Testes (`ui.js`, `tests/simulation.test.js`)**
  - Integrar painel de **Meu Negócio** na aba **Carreira** (ou **Finanças**) e cobrir abertura, lucro/prejuízo, venda e herança empresarial nos testes.

---

### Etapa 14 — Fama, Redes Sociais e Rota de Risco/Crime
**Objetivo:** Oferecer caminhos alternativos e imprevisíveis de fama digital ou risco/crime, com consequências reais no currículo, finanças, reputação e justiça.

#### Tasks
- [ ] **14.1 Sistema de Redes Sociais e Fama (`resources/js/data/socialMediaData.js`, `fame.js`)**
  - Criar perfil de criador/figura pública conectado ao atributo `fama`, com seguidores, postagens (consumindo `energia`), viralizações, contratos de patrocínio e risco de polêmicas/cancelamentos.
- [ ] **14.2 Rota de Risco, Crime e Justiça (`crime.js`, `events/`)**
  - Criar ações arriscadas/ilegais (ex.: *Pequeno Golpe*, *Aposta Clandestina*, *Sonegação*) com chance de ganho rápido vs. risco de multa, processo judicial ou prisão (com tempo de pena, registro de antecedentes e bloqueio de certas carreiras).
- [ ] **14.3 Interface e Testes (`ui.js`, `tests/simulation.test.js`)**
  - Exibir painel de **Mídia / Fama** e opções de risco na interface, e cobrir seguidores/patrocínios, crimes, penalidades e impacto em carreiras nos testes.
