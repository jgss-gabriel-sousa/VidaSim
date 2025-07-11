import { game } from "./gameData.js";

export const modifiersData = {
    trabalhando: {
        duration: 5,
        effect: () => {
            game.personagem.dinheiro += 50;
        }
    }
};
