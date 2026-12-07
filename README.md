# VidaSim

**VidaSim** é um jogo desktop de simulação de vida baseado em texto e escolhas (em português brasileiro), construído com **Neutralinojs**, **HTML5**, **CSS3** e **JavaScript Vanilla (ES Modules)**, projetado para rodar 100% offline.

## Como Executar

### Opção 1 — Via Neutralino CLI
Se você tiver o `@neutralinojs/neu` instalado globalmente:
```powershell
neu run
```

### Opção 2 — Via binário local (Windows)
```powershell
.\bin\neutralino-win_x64.exe --load-dir-res --path=.
```

## Estrutura do Projeto

```text
VidaSim/
├── neutralino.config.json        # Configuração do app desktop Neutralinojs
├── docs/
│   └── plano-de-desenvolvimento.md  # Roadmap de etapas e tasks do jogo
├── resources/
│   ├── index.html                # Estrutura principal da interface
│   ├── styles/
│   │   └── base.css              # Estilos da HUD e modais
│   └── js/
│       ├── app.js                # Inicialização do Neutralino e ciclo anual
│       ├── personagem.js         # Modelo de atributos do personagem
│       ├── events.js             # Motor de fila de eventos e modificadores
│       ├── modal.js              # Componente de modal nativo offline
│       ├── ui.js                 # Atualização da HUD e barras de status
│       ├── funcs.js              # Utilitários (rand, clamp, atributos e flags)
│       ├── gameTime.js           # Controle de pausa/retomada do fluxo
│       └── data/
│           ├── gameData.js       # Estado central do jogo
│           ├── eventsData.js     # Catálogo de eventos e escolhas
│           └── modifiersData.js  # Catálogo de modificadores temporários
└── .agents/                      # Regras e skills para agentes de desenvolvimento
```

## Roadmap

Acompanhe as etapas e tarefas de desenvolvimento em [docs/plano-de-desenvolvimento.md](docs/plano-de-desenvolvimento.md).

## Licença

[MIT](LICENSE)
