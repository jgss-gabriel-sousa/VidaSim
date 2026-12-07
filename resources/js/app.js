import { game, resetGame } from "./data/gameData.js";
import { checkEvents, limparFilaDeEventos } from "./events.js";
import { hasFlag, removeFlag } from "./funcs.js";
import { isGamePaused, pauseGame, playGame } from "./gameTime.js";
import { aplicarEnvelhecimentoAnual, verificarMorte } from "./lifecycle.js";
import { criarNovoPersonagem, gerarNomeAleatorio, ORIGENS_PERSONAGEM } from "./personagem.js";
import {
    casarComParceiro,
    conhecerAmigo,
    conhecerParceiro,
    interagirRelacionamento,
    processarRelacionamentosAnual,
    terFilho
} from "./relationships.js";
import {
    aposentarPersonagem,
    comprarBem,
    contratarCarreira,
    executarAtividade,
    investir,
    matricularCurso,
    pedirDemissao,
    pedirPromocao,
    processarCarreiraAnual,
    processarEconomiaAnual,
    processarEducacaoAnual,
    recarregarAcoesAnuais,
    resgatarInvestimento,
    venderBem
} from "./systems.js";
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
    adicionarLog(`${game.personagem.nome} nasceu! Origem: ${origemNome}.`, "marco");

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

function registrarLogs(lista) {
    for (const entry of lista) {
        adicionarLog(entry.texto, entry.tipo);
    }
}

function avancarAno() {
    if (isGamePaused() || game.encerrado) return;

    const idadeAnterior = game.personagem.idade;
    game.personagem.idade++;
    game.totalDias += 365;
    recarregarAcoesAnuais();

    if (hasFlag("empregoNovo")) {
        removeFlag("empregoNovo");
    }

    registrarLogs(aplicarEnvelhecimentoAnual(idadeAnterior, game.personagem.idade));
    registrarLogs(processarRelacionamentosAnual());
    registrarLogs(processarEducacaoAnual());
    registrarLogs(processarCarreiraAnual());
    registrarLogs(processarEconomiaAnual());

    updateUI();

    if (verificarFimDeVida()) return;

    checkEvents(() => {
        verificarFimDeVida();
    });
}

function selecionarAba(tabId) {
    const botoes = document.querySelectorAll(".tab-btn");
    const paineis = document.querySelectorAll(".tab-panel");

    for (const btn of botoes) {
        btn.classList.toggle("active", btn.dataset.tab === tabId);
    }

    for (const panel of paineis) {
        panel.classList.toggle("hidden", panel.id !== `tab-${tabId}`);
    }
}

function tratarCliquePainel(event) {
    const btn = event.target.closest(".panel-action-btn");
    if (!btn || btn.disabled || isGamePaused() || game.encerrado) return;

    const { action, id, tipo, valor } = btn.dataset;
    let res = null;

    if (action === "atividade") res = executarAtividade(id);
    else if (action === "matricular") res = matricularCurso(id);
    else if (action === "contratar") res = contratarCarreira(id);
    else if (action === "promocao") res = pedirPromocao();
    else if (action === "demissao") res = pedirDemissao();
    else if (action === "aposentar") res = aposentarPersonagem();
    else if (action === "comprar-bem") res = comprarBem(id);
    else if (action === "vender-bem") res = venderBem(id);
    else if (action === "investir") res = investir(tipo, Number(valor));
    else if (action === "resgatar") res = resgatarInvestimento(tipo, "tudo");
    else if (action === "conhecer-amigo") res = conhecerAmigo();
    else if (action === "conhecer-parceiro") res = conhecerParceiro();
    else if (action === "casar") res = casarComParceiro();
    else if (action === "ter-filho") res = terFilho();
    else if (action === "interagir-npc") res = interagirRelacionamento(id, tipo);

    if (res?.ok && res.log) {
        adicionarLog(res.log.texto, res.log.tipo);
        updateUI();
        verificarFimDeVida();
    }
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
    const actionsContainer = document.getElementById("actions");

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

    actionsContainer?.addEventListener("click", (event) => {
        const tabBtn = event.target.closest(".tab-btn");
        if (tabBtn) {
            selecionarAba(tabBtn.dataset.tab);
            return;
        }
        tratarCliquePainel(event);
    });

    abrirTelaCriacao();
});
