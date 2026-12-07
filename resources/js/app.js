import { game, resetGame } from "./data/gameData.js";
import { checkEvents, limparFilaDeEventos } from "./events.js";
import { hasFlag, removeFlag } from "./funcs.js";
import { isGamePaused, pauseGame, playGame } from "./gameTime.js";
import { aplicarEnvelhecimentoAnual, verificarMorte } from "./lifecycle.js";
import { criarNovoPersonagem, gerarNomeAleatorio, ORIGENS_PERSONAGEM } from "./personagem.js";
import { adicionarLog, exibirResumoDaVida, mostrarTela, renderLog, updateUI } from "./ui.js";

let previewPersonagem = null;

function initNeutralino() {
    if (typeof Neutralino === "undefined") return;

    Neutralino.init();
    Neutralino.events.on("windowClose", () => {
        Neutralino.app.exit();
    });
}

function atualizarPreviewCriacao() {
    const genero = document.getElementById("select-genero")?.value ?? "masculino";
    const origem = document.getElementById("select-origem")?.value ?? "equilibrado";
    const descEl = document.getElementById("origem-descricao");
    const gridEl = document.getElementById("preview-atributos");

    if (descEl) {
        descEl.textContent = ORIGENS_PERSONAGEM[origem]?.descricao ?? "";
    }

    previewPersonagem = criarNovoPersonagem({ nome: "Preview", genero, origem });

    if (!gridEl) return;
    const campos = [
        ["Saúde", previewPersonagem.saude],
        ["Felicidade", previewPersonagem.felicidade],
        ["Inteligência", previewPersonagem.inteligencia],
        ["Vitalidade", previewPersonagem.vitalidade],
        ["Carisma", previewPersonagem.carisma],
        ["Sabedoria", previewPersonagem.sabedoria]
    ];

    gridEl.innerHTML = "";
    for (const [label, valor] of campos) {
        const item = document.createElement("div");
        item.className = "preview-stat";
        item.innerHTML = `<span>${label}</span><strong>${valor}</strong>`;
        gridEl.appendChild(item);
    }
}

function iniciarNovaVida() {
    const nomeInput = document.getElementById("input-nome");
    const genero = document.getElementById("select-genero")?.value ?? "masculino";
    const origem = document.getElementById("select-origem")?.value ?? "equilibrado";

    limparFilaDeEventos();
    resetGame({
        nome: nomeInput?.value ?? "",
        genero,
        origem,
        atributosCustom: previewPersonagem
    });

    const origemNome = ORIGENS_PERSONAGEM[origem]?.nome ?? "Equilibrado";
    adicionarLog(
        `${game.personagem.nome} nasceu! Origem: ${origemNome}.`,
        "marco"
    );

    playGame();
    updateUI();
    renderLog();
    mostrarTela("jogo");
}

function verificarFimDeVida() {
    if (game.encerrado) return true;

    const resultado = verificarMorte();
    if (!resultado.morreu) return false;

    game.encerrado = true;
    game.causaMorte = resultado.causa;
    pauseGame();
    adicionarLog(`Fim da vida aos ${game.personagem.idade} anos. ${resultado.causa}`, "negativo");
    updateUI();
    exibirResumoDaVida();
    return true;
}

function avancarAno() {
    if (isGamePaused() || game.encerrado) return;

    const idadeAnterior = game.personagem.idade;
    game.personagem.idade++;
    game.totalDias += 365;

    if (hasFlag("empregoNovo")) {
        removeFlag("empregoNovo");
    }

    const logsEnvelhecimento = aplicarEnvelhecimentoAnual(idadeAnterior, game.personagem.idade);
    for (const entry of logsEnvelhecimento) {
        adicionarLog(entry.texto, entry.tipo);
    }

    updateUI();

    if (verificarFimDeVida()) return;

    checkEvents(() => {
        verificarFimDeVida();
    });
}

function abrirTelaCriacao() {
    const nomeInput = document.getElementById("input-nome");
    const genero = document.getElementById("select-genero")?.value ?? "masculino";
    if (nomeInput) {
        nomeInput.value = gerarNomeAleatorio(genero);
    }
    atualizarPreviewCriacao();
    mostrarTela("criacao");
}

initNeutralino();

document.addEventListener("DOMContentLoaded", () => {
    const inputNome = document.getElementById("input-nome");
    const selectGenero = document.getElementById("select-genero");
    const selectOrigem = document.getElementById("select-origem");
    const btnGerarNome = document.getElementById("btn-gerar-nome");
    const btnRolarAtributos = document.getElementById("btn-rolar-atributos");
    const btnComecarVida = document.getElementById("btn-comecar-vida");
    const btnAvancar = document.getElementById("btn-avancar");
    const btnNovaVida = document.getElementById("btn-nova-vida");

    btnGerarNome?.addEventListener("click", () => {
        if (inputNome) {
            inputNome.value = gerarNomeAleatorio(selectGenero?.value ?? "masculino");
        }
    });

    selectGenero?.addEventListener("change", () => {
        if (inputNome && !inputNome.value.trim()) {
            inputNome.value = gerarNomeAleatorio(selectGenero.value);
        }
    });

    selectOrigem?.addEventListener("change", atualizarPreviewCriacao);
    btnRolarAtributos?.addEventListener("click", atualizarPreviewCriacao);
    btnComecarVida?.addEventListener("click", iniciarNovaVida);
    btnAvancar?.addEventListener("click", avancarAno);
    btnNovaVida?.addEventListener("click", abrirTelaCriacao);

    abrirTelaCriacao();
});
