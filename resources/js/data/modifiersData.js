import { modificarAtributo } from "../funcs.js";

export const modifiersData = {
    trabalhando: {
        name: "Renda Extra",
        description: "Gera renda recorrente adicional a cada ano.",
        duration: 5,
        effect: () => {
            modificarAtributo("dinheiro", 500);
        }
    },
    inspirado: {
        name: "Inspirado",
        description: "Aumenta felicidade e inteligência a cada ano.",
        duration: 3,
        effect: () => {
            modificarAtributo("felicidade", 4);
            modificarAtributo("inteligencia", 2);
        }
    },
    esgotado: {
        name: "Esgotado",
        description: "Aumenta estresse e reduz saúde a cada ano.",
        duration: 2,
        effect: () => {
            modificarAtributo("estresse", 6);
            modificarAtributo("saude", -4);
        }
    },
    emForma: {
        name: "Em Forma",
        description: "Recupera saúde e vitalidade a cada ano.",
        duration: 3,
        effect: () => {
            modificarAtributo("saude", 4);
            modificarAtributo("vitalidade", 2);
        }
    }
};
