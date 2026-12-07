import {
    obterResumoConquistas,
    registrarFimDeVidaEstatisticas,
    verificarConquistas
} from "./achievements.js";
import { isSomAtivo, setSomAtivo, tocarSom } from "./audio.js";
import { game, resetGame } from "./data/gameData.js";
import { checkEvents, limparFilaDeEventos } from "./events.js";
import { hasFlag, removeFlag } from "./funcs.js";
import { isGamePaused, pauseGame, playGame } from "./gameTime.js";
import { aplicarEnvelhecimentoAnual, verificarMorte } from "./lifecycle.js";
import {
    alterarPadraoVida,
    processarNecessidadesAnual,
    recarregarEnergiaAnual
} from "./needs.js";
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
    carregarDoSlot,
    carregarPreferencias,
    listarSlots,
    obterUltimoSaveId,
    removerSlot,
    salvarNoSlot,
    salvarPreferencias
} from "./storage.js";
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
    resgatarInvestimento,
    venderBem
} from "./systems.js";
import {
    adicionarLog,
    aplicarTema,
    atualizarBotaoSom,
    exibirResumoDaVida,
    mostrarTela,
    renderConquistasModal,
    renderListaSlots,
    renderLog,
    resetarTrackingStatus,
    updateUI
} from "./ui.js";

let previewPersonagem = null;
let temaAtual = "claro";

function initNeutralino() {
    if (typeof Neutralino === "undefined") return;

    Neutralino.init();
    Neutralino.events.on("windowClose", () => {
        Neutralino.app.exit();
    });
}

async function inicializarPreferencias() {
    const prefs = await carregarPreferencias();
    temaAtual = prefs.tema === "escuro" ? "escuro" : "claro";
    setSomAtivo(prefs.somAtivo !== false);
    aplicarTema(temaAtual);
    atualizarBotaoSom(isSomAtivo());
}

async function abrirTelaInicial() {
    const slots = await listarSlots();
    const ultimoId = await obterUltimoSaveId();

    const btnContinuar = document.getElementById("btn-continuar");
    if (btnContinuar) {
        btnContinuar.disabled = !ultimoId;
        btnContinuar.dataset.slotId = ultimoId ?? "";
    }

    renderListaSlots(document.getElementById("home-slots-list"), slots, "carregar");
    mostrarTela("inicio");
}

async function abrirModalSaves() {
    const backdrop = document.getElementById("save-modal-backdrop");
    const slots = await listarSlots();
    renderListaSlots(document.getElementById("modal-slots-list"), slots, "salvar");
    backdrop?.classList.remove("hidden");
}

function fecharModalSaves() {
    document.getElementById("save-modal-backdrop")?.classList.add("hidden");
}

async function abrirModalConquistas() {
    const { stats, lista } = await obterResumoConquistas();
    renderConquistasModal(stats, lista);
    document.getElementById("achievements-modal-backdrop")?.classList.remove("hidden");
}

function fecharModalConquistas() {
    document.getElementById("achievements-modal-backdrop")?.classList.add("hidden");
}

async function checarNovasConquistas() {
    const novas = await verificarConquistas();
    for (const ach of novas) {
        adicionarLog(`🏆 Conquista desbloqueada: ${ach.nome} — ${ach.descricao}`, "marco");
        tocarSom("marco");
    }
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

async function iniciarNovaVida() {
    const nomeInput = document.getElementById("input-nome");
    const genero = document.getElementById("select-genero")?.value ?? "masculino";
    const origem = document.getElementById("select-origem")?.value ?? "equilibrado";

    limparFilaDeEventos();
    resetarTrackingStatus();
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
    tocarSom("marco");
    await salvarNoSlot("autosave");
}

async function carregarVidaDoSlot(slotId) {
    if (!slotId) return;
    const res = await carregarDoSlot(slotId);
    if (!res.ok) return;

    limparFilaDeEventos();
    resetarTrackingStatus();
    fecharModalSaves();

    if (game.encerrado) {
        pauseGame();
        updateUI();
        renderLog();
        exibirResumoDaVida();
    } else {
        playGame();
        updateUI();
        renderLog();
        mostrarTela("jogo");
    }
    tocarSom("positivo");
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
    tocarSom("negativo");
    checarNovasConquistas();
    registrarFimDeVidaEstatisticas();
    salvarNoSlot("autosave");
    return true;
}

function registrarLogs(lista) {
    for (const entry of lista) {
        adicionarLog(entry.texto, entry.tipo);
    }
}

function avancarAno() {
    if (isGamePaused() || game.encerrado) return;

    tocarSom("ano");
    const idadeAnterior = game.personagem.idade;
    game.personagem.idade++;
    game.totalDias += 365;
    recarregarEnergiaAnual();

    if (hasFlag("empregoNovo")) {
        removeFlag("empregoNovo");
    }

    registrarLogs(aplicarEnvelhecimentoAnual(idadeAnterior, game.personagem.idade));
    registrarLogs(processarRelacionamentosAnual());
    registrarLogs(processarEducacaoAnual());
    registrarLogs(processarCarreiraAnual());
    registrarLogs(processarEconomiaAnual());
    registrarLogs(processarNecessidadesAnual());

    updateUI();

    if (verificarFimDeVida()) return;

    checkEvents(() => {
        if (!verificarFimDeVida()) {
            checarNovasConquistas();
            salvarNoSlot("autosave");
        }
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
    else if (action === "alterar-padrao") res = alterarPadraoVida(id);
    else if (action === "conhecer-amigo") res = conhecerAmigo();
    else if (action === "conhecer-parceiro") res = conhecerParceiro();
    else if (action === "casar") res = casarComParceiro();
    else if (action === "ter-filho") res = terFilho();
    else if (action === "interagir-npc") res = interagirRelacionamento(id, tipo);

    if (res?.ok && res.log) {
        adicionarLog(res.log.texto, res.log.tipo);
        if (Array.isArray(res.extraLogs) && res.extraLogs.length > 0) {
            registrarLogs(res.extraLogs);
        }
        tocarSom(res.log.tipo === "negativo" ? "negativo" : res.log.tipo === "marco" ? "marco" : "clique");
        updateUI();
        if (!verificarFimDeVida()) {
            checarNovasConquistas();
            salvarNoSlot("autosave");
        }
    }
}

async function tratarAcaoSlot(event, origem) {
    const btn = event.target.closest("[data-slot-action]");
    if (!btn) return;

    const acao = btn.dataset.slotAction;
    const slotId = btn.dataset.slotId;

    if (acao === "salvar") {
        await salvarNoSlot(slotId);
        tocarSom("positivo");
        adicionarLog(`Progresso salvo no ${slotId.toUpperCase()}.`, "neutro");
        await abrirModalSaves();
    } else if (acao === "carregar") {
        await carregarVidaDoSlot(slotId);
    } else if (acao === "apagar") {
        await removerSlot(slotId);
        tocarSom("clique");
        if (origem === "modal") {
            await abrirModalSaves();
        } else {
            await abrirTelaInicial();
        }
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

document.addEventListener("DOMContentLoaded", async () => {
    await inicializarPreferencias();

    const inputNome = document.getElementById("input-nome");
    const selectGenero = document.getElementById("select-genero");
    const selectOrigem = document.getElementById("select-origem");

    document.getElementById("btn-toggle-tema")?.addEventListener("click", async () => {
        temaAtual = temaAtual === "escuro" ? "claro" : "escuro";
        aplicarTema(temaAtual);
        await salvarPreferencias({ tema: temaAtual });
        tocarSom("clique");
    });

    document.getElementById("btn-toggle-som")?.addEventListener("click", async () => {
        const novoEstado = !isSomAtivo();
        setSomAtivo(novoEstado);
        atualizarBotaoSom(novoEstado);
        await salvarPreferencias({ somAtivo: novoEstado });
        if (novoEstado) tocarSom("clique");
    });

    document.getElementById("btn-header-inicio")?.addEventListener("click", abrirTelaInicial);
    document.getElementById("btn-header-salvar")?.addEventListener("click", abrirModalSaves);
    document.getElementById("btn-header-conquistas")?.addEventListener("click", abrirModalConquistas);
    document.getElementById("btn-fechar-save-modal")?.addEventListener("click", fecharModalSaves);
    document.getElementById("btn-fechar-achievements-modal")?.addEventListener("click", fecharModalConquistas);

    document.getElementById("btn-continuar")?.addEventListener("click", (e) => {
        const slotId = e.currentTarget.dataset.slotId;
        carregarVidaDoSlot(slotId);
    });
    document.getElementById("btn-home-nova-vida")?.addEventListener("click", abrirTelaCriacao);

    document.getElementById("home-slots-list")?.addEventListener("click", (e) => tratarAcaoSlot(e, "home"));
    document.getElementById("modal-slots-list")?.addEventListener("click", (e) => tratarAcaoSlot(e, "modal"));

    document.getElementById("btn-gerar-nome")?.addEventListener("click", () => {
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
    document.getElementById("btn-rolar-atributos")?.addEventListener("click", atualizarPreviewCriacao);
    document.getElementById("btn-comecar-vida")?.addEventListener("click", iniciarNovaVida);
    document.getElementById("btn-avancar")?.addEventListener("click", avancarAno);
    document.getElementById("btn-nova-vida")?.addEventListener("click", abrirTelaCriacao);

    document.getElementById("actions")?.addEventListener("click", (event) => {
        const tabBtn = event.target.closest(".tab-btn");
        if (tabBtn) {
            selecionarAba(tabBtn.dataset.tab);
            tocarSom("clique");
            return;
        }
        tratarCliquePainel(event);
    });

    await abrirTelaInicial();
});
