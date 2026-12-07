import { game } from "./data/gameData.js";

let pausado = false;

function sincronizarControles() {
    const travado = pausado || game.encerrado;
    const btnAvancar = document.getElementById("btn-avancar");
    if (btnAvancar) {
        btnAvancar.disabled = travado;
    }

    const botoesAcao = document.querySelectorAll(".panel-action-btn");
    for (const btn of botoesAcao) {
        if (travado) {
            btn.disabled = true;
        } else if (btn.dataset.baseDisabled !== "true") {
            btn.disabled = false;
        }
    }
}

export function isGamePaused() {
    return pausado;
}

export function pauseGame() {
    pausado = true;
    sincronizarControles();
}

export function playGame() {
    pausado = false;
    sincronizarControles();
}
