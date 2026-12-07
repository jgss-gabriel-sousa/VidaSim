import { modificarAtributo } from "../funcs.js";

export const modifiersData = {
    trabalhando: {
        name: "Trabalhando",
        description: "Gera renda recorrente a cada ano.",
        duration: 5,
        effect: () => {
            modificarAtributo("dinheiro", 50);
        }
    }
};
