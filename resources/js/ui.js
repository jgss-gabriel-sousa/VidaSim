import { game } from "./data/gameData.js";
import { clamp } from "./funcs.js";

export function updateUI() {
    atualizarLabel("nome", game.personagem.nome);
    atualizarLabel("idade", game.personagem.idade);
    atualizarLabel("dinheiro", game.personagem.dinheiro);
    atualizarLabel("saude", game.personagem.saude);
    atualizarLabel("felicidade", game.personagem.felicidade);
    atualizarLabel("estresse", game.personagem.estresse);

    atualizarBarra("saude", game.personagem.saude);
    atualizarBarra("felicidade", game.personagem.felicidade);
    atualizarBarra("estresse", game.personagem.estresse, "reversed");
}

export function modifiersUI() {
    // Será expandido na Etapa 1.3 para renderizar chips de modificadores ativos
}

function atualizarLabel(id, valor) {
    const label = document.getElementById(id);
    if (label) {
        label.textContent = valor;
    }
}

function atualizarBarra(id, valor, type = "normal") {
    const progressBar = document.getElementById("progress-bar-" + id);
    if (!progressBar) return;

    const percentual = clamp(valor, 0, 100);
    progressBar.style.width = percentual + "%";

    if (type === "normal") {
        if (percentual >= 70) {
            progressBar.style.backgroundColor = "#4caf50";
        } else if (percentual >= 40) {
            progressBar.style.backgroundColor = "#ff9800";
        } else {
            progressBar.style.backgroundColor = "#f44336";
        }
    } else if (type === "reversed") {
        if (percentual >= 70) {
            progressBar.style.backgroundColor = "#f44336";
        } else if (percentual >= 40) {
            progressBar.style.backgroundColor = "#ff9800";
        } else {
            progressBar.style.backgroundColor = "#4caf50";
        }
    }
}
