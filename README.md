# VidaSim

**VidaSim** é um jogo desktop de simulação de vida baseado em texto e escolhas (em português brasileiro), construído com **Neutralinojs**, **HTML5**, **CSS3** e **JavaScript Vanilla (ES Modules)**, projetado para rodar **100% offline**.

## Funcionalidades (v1.0)
- **Criação de Personagem:** escolha nome (ou gere aleatoriamente), gênero/pronomes, perfil de origem e role atributos iniciais.
- **Ciclo de Vida Completo:** envelhecimento por fases (*Infância*, *Adolescência*, *Jovem Adulto*, *Adulto*, *Idoso*), linha do tempo agrupada por idade, condições de morte natural/saúde e tela de **Resumo da Vida** com arquétipos.
- **Ações, Educação, Carreira e Finanças:** pontos de ação anuais, 7 atividades, progressão escolar automática + 6 cursos técnicos/superiores, 8 carreiras com plano de promoção e aposentadoria, custo de vida, compra/venda de bens e investimentos (*Renda Fixa* e *Ações*).
- **Relacionamentos e Narrativa Emergente:** geração de família inicial, amigos, namoro, casamento, filhos e **44 eventos** organizados por fase da vida com escolhas e cadeias narrativas.
- **Persistência, UX e Conquistas:** Save/Load em múltiplos slots (`Neutralino.storage` + fallback `localStorage`), tema claro/escuro, efeitos sonoros sintetizados offline (Web Audio API) e **12 conquistas** com estatísticas globais persistentes.

## Como Executar

### Via Neutralino CLI
```powershell
neu run
```

### Via binário local (Windows)
```powershell
.\bin\neutralino-win_x64.exe --load-dir-res --path=.
```

## Testes Automatizados
Execute a suíte de testes (`node:test`, sem dependências externas):
```powershell
node --test tests/simulation.test.js
```
*(Ou `npm test`.)*

## Empacotamento / Release
Com o CLI `@neutralinojs/neu` instalado:
```powershell
neu build --release
```
*(Em `neutralino.config.json`, `enableInspector` já está desabilitado para produção e `appIcon.png` configurado em `resources/icons/appIcon.png`.)*

## Roadmap
Consulte o histórico completo de etapas e tarefas em [docs/plano-de-desenvolvimento.md](docs/plano-de-desenvolvimento.md).

## Licença
[MIT](LICENSE)
