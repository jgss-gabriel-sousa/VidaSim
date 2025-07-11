import { game } from "./data/gameData.js";

export function updateUI() {
    atualizarLabel("nome", game.personagem.nome);
    atualizarLabel("idade", game.personagem.idade);
    atualizarLabel("dinheiro", game.personagem.dinheiro);
    atualizarLabel("saude", game.personagem.saude);
    atualizarLabel("felicidade", game.personagem.felicidade);
    atualizarLabel("estresse", game.personagem.estresse);

    atualizarBarra("saude", game.personagem.saude);
    atualizarBarra("felicidade", game.personagem.felicidade);
    //atualizarBarra("energia", game.personagem.energia);
    atualizarBarra("estresse", game.personagem.estresse, "reversed");
}

export function modifiersUI() {
    console.log("Atualizar UI de modificadores...");
}

function atualizarLabel(id, valor) {
    const label = document.getElementById(id);

    if (label) {
        label.textContent = valor;
    }
}


function atualizarBarra(id, valor, type = "normal") {
    const progressBar = document.getElementById("progress-bar-"+id);
    progressBar.style.width = Math.max(0, Math.min(valor, 100)) + "%";

    if (type === "normal") {
        if (valor >= 70) {
            progressBar.style.backgroundColor = "#4caf50";
        } else if (valor >= 40) {
            progressBar.style.backgroundColor = "#ff9800";
        } else {
            progressBar.style.backgroundColor = "#f44336";
        }
    }
    else if (type === "reversed") {
        if (valor >= 70) {
            progressBar.style.backgroundColor = "#f44336";
        } else if (valor >= 40) {
            progressBar.style.backgroundColor = "#ff9800";
        } else {
            progressBar.style.backgroundColor = "#4caf50";
        }
    }
}