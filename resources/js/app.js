import { game } from "./data/gameData.js";
import { checkEvents } from "./events.js";
import { hasFlag, removeFlag } from "./funcs.js";
import { updateUI } from "./ui.js";

function avancarAno() {
    game.personagem.idade++;
    game.totalDias += 365;

    //game.personagem.saude -= Math.floor(Math.random() * 10);
    //game.personagem.estresse += Math.floor(Math.random() * 5);

    if(hasFlag("empregoNovo")) {
        removeFlag("empregoNovo");
    }

    updateUI();
    checkEvents();
}

updateUI();
document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("button").addEventListener("click", avancarAno);
});