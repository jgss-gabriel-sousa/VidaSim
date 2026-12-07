import { game } from "./data/gameData.js";

let pausado = false;

function sincronizarControles() {
    const travado = pausado || game.encerrado;
    const botoes = document.querySelectorAll("#actions button");
    for (const btn of botoes) {
        btn.disabled = travado;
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
