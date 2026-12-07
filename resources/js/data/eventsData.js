import { game } from "./gameData.js";
import { setFlag, hasFlag, modificarAtributo, definirAtributo } from "../funcs.js";
import { infanciaEvents } from "./events/infanciaEvents.js";
import { adolescenciaEvents } from "./events/adolescenciaEvents.js";
import { adultoEvents } from "./events/adultoEvents.js";
import { idosoEvents } from "./events/idosoEvents.js";
import { relacionamentoEvents } from "./events/relacionamentoEvents.js";

const coreEvents = {
    empregoNovo: {
        title: "Proposta de Trabalho Extra",
        message: "Um conhecido ofereceu um trabalho extra como entregador com bônus inicial de R$ 300.",
        rareness: 6,
        condition: () => game.personagem.idade >= 18 && !hasFlag("empregoNovo"),
        onTrigger: () => {
            modificarAtributo("dinheiro", 300);
            setFlag("empregoNovo");
        },
        modifier: "trabalhando",
        logText: "Você aceitou um bico como entregador (+R$ 300 e renda extra temporária).",
        logType: "positivo"
    },

    loteria: {
        title: "Bilhete Premiado",
        message: "Você ganhou R$ 10.000 na loteria!",
        rareness: 12,
        condition: () => hasFlag("apostouNaLoteria"),
        onTrigger: () => {
            modificarAtributo("dinheiro", 10000);
            modificarAtributo("felicidade", 20);
            setFlag("apostouNaLoteria", false);
        },
        logText: "Sorte grande! Você ganhou R$ 10.000 na loteria!",
        logType: "marco"
    },

    universidade: {
        title: "Encruzilhada dos 18 Anos",
        message: "Você concluiu o ensino médio. Qual será o seu primeiro grande passo?",
        rareness: 2,
        condition: () =>
            game.personagem.idade >= 18 &&
            !game.modifiers.trabalhando &&
            !hasFlag("decidiuPosEnsinoMedio"),
        choices: [
            {
                label: "Dedicar-se aos estudos superiores",
                logText: "Decidiu focar nos estudos superiores após o ensino médio.",
                logType: "marco",
                effect: () => {
                    definirAtributo("educacaoFormal", Math.max(game.personagem.educacaoFormal, 1));
                    modificarAtributo("inteligencia", 10);
                    modificarAtributo("dinheiro", -1000);
                    setFlag("decidiuPosEnsinoMedio");
                }
            },
            {
                label: "Entrar direto no mercado de trabalho",
                logText: "Decidiu entrar direto no mercado de trabalho.",
                logType: "marco",
                effect: () => {
                    definirAtributo("educacaoFormal", Math.max(game.personagem.educacaoFormal, 1));
                    modificarAtributo("dinheiro", 1200);
                    modificarAtributo("felicidade", 5);
                    setFlag("decidiuPosEnsinoMedio");
                }
            },
            {
                label: "Fazer um ano sabático viajando",
                logText: "Decidiu tirar um ano sabático para conhecer novos lugares.",
                logType: "marco",
                effect: () => {
                    modificarAtributo("felicidade", 15);
                    modificarAtributo("sabedoria", 8);
                    modificarAtributo("dinheiro", -500);
                    setFlag("decidiuPosEnsinoMedio");
                }
            }
        ]
    }
};

export const eventsData = {
    ...coreEvents,
    ...infanciaEvents,
    ...adolescenciaEvents,
    ...adultoEvents,
    ...idosoEvents,
    ...relacionamentoEvents
};
