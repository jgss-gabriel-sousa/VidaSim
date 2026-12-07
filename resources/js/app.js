import { game } from "./data/gameData.js";
import { checkEvents } from "./events.js";
import { hasFlag, removeFlag } from "./funcs.js";
import { updateUI } from "./ui.js";

function initNeutralino() {
    if (typeof Neutralino === "undefined") return;

    Neutralino.init();
    Neutralino.events.on("windowClose", () => {
        Neutralino.app.exit();
    });
}

function avancarAno() {
    game.personagem.idade++;
    game.totalDias += 365;

    if (hasFlag("empregoNovo")) {
        removeFlag("empregoNovo");
    }

    updateUI();
    checkEvents();
}

initNeutralino();

document.addEventListener("DOMContentLoaded", () => {
    updateUI();
    const btnAvancar = document.querySelector("#actions button");
    if (btnAvancar) {
        btnAvancar.addEventListener("click", avancarAno);
    }
});
