import { game } from "./gameData.js";
import { setFlag, hasFlag, modificarAtributo, definirAtributo } from "../funcs.js";

export const eventsData = {
    empregoNovo: {
        title: "Proposta de Emprego",
        message: "Você recebeu uma oferta para trabalhar como entregador.",
        rareness: 0,
        condition: () => game.personagem.idade >= 18 && !hasFlag("empregoNovo"),
        onTrigger: () => {
            modificarAtributo("dinheiro", 300);
            setFlag("empregoNovo");
        },
        modifier: "trabalhando"
    },

    loteria: {
        title: "Bilhete Premiado",
        message: "Você ganhou R$1000 na loteria!",
        rareness: 20,
        condition: () => hasFlag("apostouNaLoteria"),
        onTrigger: () => {
            modificarAtributo("dinheiro", 1000);
        }
    },

    universidade: {
        title: "Ingresso na Universidade",
        message: "Você terminou o ensino médio. O que deseja fazer?",
        rareness: 5,
        condition: () =>
            game.personagem.idade >= 18 &&
            !game.modifiers.trabalhando &&
            !hasFlag("decidiuPosEnsinoMedio"),
        choices: [
            {
                label: "Fazer faculdade",
                logText: "Decidiu cursar faculdade.",
                effect: () => {
                    definirAtributo("educacaoFormal", 2);
                    modificarAtributo("inteligencia", 10);
                    modificarAtributo("dinheiro", -1000);
                    setFlag("decidiuPosEnsinoMedio");
                }
            },
            {
                label: "Começar a trabalhar",
                logText: "Decidiu entrar direto no mercado de trabalho.",
                effect: () => {
                    definirAtributo("educacaoFormal", 1);
                    modificarAtributo("dinheiro", 300);
                    modificarAtributo("felicidade", 5);
                    setFlag("decidiuPosEnsinoMedio");
                }
            },
            {
                label: "Viajar pelo mundo",
                logText: "Decidiu viajar pelo mundo após o ensino médio.",
                effect: () => {
                    modificarAtributo("felicidade", 15);
                    modificarAtributo("dinheiro", -500);
                    modificarAtributo("saude", -5);
                    setFlag("decidiuPosEnsinoMedio");
                }
            }
        ]
    }
};
