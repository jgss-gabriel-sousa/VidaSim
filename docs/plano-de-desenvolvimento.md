# Plano de Desenvolvimento — VidaSim

Este documento organiza o desenvolvimento do **VidaSim** em etapas incrementais, partindo da estabilização do protótipo atual até uma versão completa, balanceada e distribuível em Neutralinojs.

---

## Diagnóstico do Estado Atual
- **O que já existe:** Estrutura Neutralinojs funcionando, HUD básica (`Nome`, `Idade`, `Dinheiro`, `Saúde`, `Felicidade`, `Estresse`), modelo inicial de atributos do personagem (`personagem.js`), protótipo de fila de eventos (`events.js`), catálogo inicial de 3 eventos (`eventsData.js`) e 1 modificador (`modifiersData.js`).
- **Principais lacunas:** Bugs estruturais no motor de eventos e estado, falta de ciclo completo de vida (criação de personagem até morte/resumo), ausência de ações ativas do jogador além de avançar ano, log narrativo inativo, falta de sistema de save/load e dependência externa de CDN para modais.

---

## Etapa 0 — Estabilização e Fundação Técnica
**Objetivo:** Corrigir os bugs existentes no protótipo e preparar uma base limpa, offline-first e previsível.

### Tasks
- [x] **0.1 Corrigir HTML e configuração do Neutralino**
  - Remover a tag `<html>` duplicada em `resources/index.html`.
  - Atualizar `neutralino.config.json` (`applicationId` próprio ex.: `br.vidasim.app`, remover `globalVariables` de teste, revisar tamanho inicial/mínimo da janela).
  - Inicializar `Neutralino.init()` e tratar `windowClose` em `resources/js/app.js` para encerrar o processo corretamente.
- [x] **0.2 Corrigir bugs de estado e clamping**
  - Inicializar `totalDias: 0` em `resources/js/data/gameData.js` (atualmente gera `NaN`).
  - Criar utilitário `clamp(value, min, max)` e helper `modificarAtributo(nome, delta)` em `funcs.js` / `personagem.js` para garantir que atributos percentuais fiquem sempre entre `0` e `100`.
  - Corrigir `game.educacaoFormal` → `game.personagem.educacaoFormal` em `eventsData.js`.
  - Corrigir checagem `!hasFlag("trabalhando")` → `!game.modifiers.trabalhando` em `eventsData.js`.
- [x] **0.3 Refatorar o motor de eventos (`events.js`)**
  - Unificar suporte a eventos informativos e eventos com escolhas (`choices: [{ label, effect, logText }]`), eliminando o conflito atual de `Swal.fire` duplo no evento `universidade`.
  - Tornar `imageUrl` opcional no modal de eventos (evitando erros `404` por `./img/events/*.webp` inexistentes).
  - Remover `console.log` excessivos de depuração.
- [x] **0.4 Eliminar dependência crítica de CDN**
  - Baixar SweetAlert2 localmente para `resources/vendor/` ou implementar um componente de modal nativo em HTML/CSS/JS (garantindo funcionamento 100% offline).
- [x] **0.5 Atualizar `README.md`**
  - Substituir o README do template `neutralinojs-minimal` pela documentação real do **VidaSim** (descrição, como rodar, estrutura).

**Critério de conclusão:** App abre offline sem erros no console, avança anos sem `NaN`, eventos simples e com escolhas funcionam em fila sem sobrescrever modais.

---

## Etapa 1 — Core Loop Jogável (MVP de Vida Completa)
**Objetivo:** Permitir jogar uma vida completa do nascimento (idade 0) até o fim da vida, com decisões, histórico visível e recomeço.

### Tasks
- [x] **1.1 Tela de Criação de Personagem**
  - Permitir escolher nome (ou gerar nome brasileiro aleatório), gênero/pronomes e opcionalmente rolar atributos iniciais (ou escolher uma origem/perfil).
  - Criar função `criarNovoPersonagem()` (factory) para permitir reiniciar partidas sem recarregar a página.
- [x] **1.2 Histórico Narrativo (`#log`)**
  - Implementar `adicionarLog(texto, tipo)` em `ui.js` integrando com `game.personagem.historicoEventos`.
  - Agrupar entradas por idade (ex.: `— 18 anos —`), com rolagem automática para o fim e estilos visuais por categoria (positivo, negativo, neutro, marco).
- [x] **1.3 Interface de Modificadores Ativos**
  - Implementar `modifiersUI()` para exibir badges/chips dos modificadores ativos (nome, ícone/cor, anos restantes e tooltip com efeito).
- [x] **1.4 Mecânica de Envelhecimento e Fases da Vida**
  - Definir fases: **Infância (0–11)**, **Adolescência (12–17)**, **Jovem Adulto (18–29)**, **Adulto (30–59)** e **Idoso (60+)**.
  - Aplicar variações naturais anuais coerentes (ex.: crescimento de força/inteligência na juventude, desgaste gradual de saúde na velhice, impacto de estresse alto na saúde e felicidade).
- [x] **1.5 Sistema de Morte, Game Over e Resumo da Vida**
  - Implementar condições de fim de vida (saúde `<= 0` ou chance crescente de morte natural em idades avançadas).
  - Exibir tela de **Resumo da Vida** (idade final, patrimônio, carreira, principais marcos do histórico, título/arquétipo obtido) com botão **"Iniciar Nova Vida"**.
- [x] **1.6 Controle real de Pausa (`gameTime.js`)**
  - Travar o botão "Avançar 1 ano" e ações enquanto houver evento/decisão pendente na fila.

**Critério de conclusão:** Um jogador consegue criar um personagem, viver de 0 até a morte tomando decisões, acompanhar tudo pelo log e começar uma nova vida.

---

## Etapa 2 — Ações do Jogador, Educação, Carreira e Finanças
**Objetivo:** Dar agência real ao jogador entre um ano e outro, indo além de eventos puramente aleatórios.

### Tasks
- [x] **2.1 Sistema de Energia / Pontos de Ação Anuais**
  - Dar ao jogador um limite de ações por ano (ex.: 2 ou 3 ações/ano, ou barra de `energia` que recarrega ao avançar o ano).
- [x] **2.2 Catálogo de Atividades (`data/activitiesData.js`)**
  - Criar ações desbloqueadas por idade/dinheiro: *Estudar*, *Fazer Academia*, *Descansar/Meditar*, *Sair com Amigos*, *Ir ao Médico*, *Apostar na Loteria* (conectando com o evento `loteria` já existente!), *Trabalhar Extra*.
- [x] **2.3 Sistema de Educação Formal**
  - Progressão automática na infância/adolescência (Ensino Fundamental → Médio) com desempenho influenciado por `inteligencia`, `estresse` e ações de estudo.
  - Escolha de graduação/curso técnico/faculdade (áreas como Tecnologia, Medicina, Direito, Artes, Negócios) com custo, duração e impacto em carreiras.
- [x] **2.4 Sistema de Carreira e Empregos (`data/careersData.js`)**
  - Criar catálogo de empregos com requisitos (idade, educação, atributos), salário anual, impacto de estresse e plano de carreira (Júnior → Pleno → Sênior → Diretor).
  - Ações de carreira: procurar emprego, pedir promoção, mudar de emprego, se aposentar.
- [x] **2.5 Economia Pessoal e Bens**
  - Custo de vida anual (moradia, alimentação) a partir da vida adulta.
  - Loja/Patrimônio básico (alugar/comprar casa, carro, reservas/investimentos com rendimento anual e risco).

**Critério de conclusão:** O jogador toma decisões estratégicas todo ano equilibrando dinheiro, saúde, estresse, estudos e carreira.

---

## Etapa 3 — Relacionamentos e Narrativa Emergente
**Objetivo:** Tornar cada vida única através de vínculos com NPCs e eventos encadeados baseados na personalidade do personagem.

### Tasks
- [x] **3.1 Sistema de Relacionamentos (`data/relationshipsData.js`)**
  - Gerar família inicial (pais/irmãos) com nome, idade e nível de afinidade (`0..100`).
  - Permitir conhecer amigos, parceiros amorosos, casar e ter filhos.
  - Ações de relacionamento: conversar, dar presente, passar tempo junto, discutir/afastar.
- [x] **3.2 Expansão do Pool de Eventos por Fase da Vida**
  - Organizar `eventsData.js` em módulos ou categorias (`infancia`, `adolescencia`, `adulto`, `idoso`, `trabalho`, `saude`, `relacionamento`).
  - Criar pelo menos 40–60 eventos variados com escolhas significativas e consequências de curto e longo prazo.
- [x] **3.3 Uso efetivo dos Atributos Ocultos e Cadeias Narrativas**
  - Integrar `ambicao`, `etica`, `rebeldia`, `fama`, `carisma`, `sabedoria` e `resiliencia` nas condições e probabilidades de sucesso de eventos.
  - Criar cadeias de eventos conectadas via `flags` (ex.: decisões na adolescência refletindo em oportunidades ou consequências na vida adulta).

**Critério de conclusão:** Duas partidas diferentes geram histórias claramente distintas conforme as escolhas, personalidade e relacionamentos do personagem.

---

## Etapa 4 — Persistência, UI/UX e Polimento Visual
**Objetivo:** Transformar a interface de protótipo em uma experiência desktop polida, clara e agradável.

### Tasks
- [x] **4.1 Sistema de Save / Load (Múltiplos Slots)**
  - Garantir serialização 100% JSON do estado `game`.
  - Implementar salvamento automático e manual usando `Neutralino.storage` / `Neutralino.filesystem` (com fallback para `localStorage` no modo browser).
  - Tela inicial com: *Continuar*, *Nova Vida* e *Carregar Jogo*.
- [x] **4.2 Redesign da Interface e Layout Responsivo**
  - Organizar a tela em layout moderno com painel lateral de perfil/atributos, área central de linha do tempo (`#log`) e abas inferiores/laterais: **Ações**, **Carreira**, **Relacionamentos**, **Bens**, **Atributos Detalhados**.
  - Adicionar tema claro/escuro e melhorar tipografia, contraste e feedback visual nas mudanças de status (ex.: indicadores `+10`, `-5` animados).
- [x] **4.3 Assets Visuais e Sonoros**
  - Adicionar ícones para atributos, ações e modificadores.
  - Criar ilustrações/ícones para eventos (ou sistema de ícones por categoria com fallback limpo).
  - Efeitos sonoros sutis e opcionais (com botão de mudo) para avanço de ano, eventos positivos/negativos e conquistas.

**Critério de conclusão:** Interface intuitiva, responsiva na janela Neutralino, com progresso salvo entre sessões.

---

## Etapa 5 — Balanceamento, Conquistas, Testes e Release
**Objetivo:** Garantir qualidade, rejogabilidade e empacotamento para distribuição.

### Tasks
- [x] **5.1 Sistema de Conquistas e Estatísticas Globais**
  - Criar conquistas desbloqueáveis (ex.: *Milionário*, *Centenário*, *Formado*, *Família Grande*, *Vida Zen*) persistidas entre partidas.
- [x] **5.2 Balanceamento da Simulação**
  - Testar múltiplas rotas de jogo (foco em estudos, foco em trabalho cedo, vida arriscada, foco em saúde) para evitar estratégias quebradas ou progressão travada.
- [x] **5.3 Testes Automatizados da Lógica de Simulação**
  - Adicionar suíte leve de testes (ex.: Node built-in `node:test`) cobrindo `clamp`, flags, cálculo de envelhecimento, sorteio de eventos e serialização de save/load.
- [x] **5.4 Empacotamento e Release**
  - Configurar `neu build` para gerar executáveis (Windows, Linux e macOS), verificar ícone do app (`appIcon.png`), desabilitar `enableInspector` em produção e publicar v1.0.

**Critério de conclusão:** Build final empacotado, testado e pronto para distribuição.

---

## Ordem Recomendada de Execução Imediata
1. Concluir a **Etapa 0** inteira (rápida e elimina todos os bugs atuais).
2. Entregar a **Etapa 1** para ter o primeiro protótipo jogável de ponta a ponta.
3. Avançar iterativamente pelas **Etapas 2 → 3 → 4 → 5**, validando a diversão e o balanceamento a cada etapa.
