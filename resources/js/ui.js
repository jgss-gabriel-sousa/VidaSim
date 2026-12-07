import { game } from "./data/gameData.js";
import { modifiersData } from "./data/modifiersData.js";
import { clamp } from "./funcs.js";
import { obterFaseDaVida, obterTextoEducacao, calcularArquetipo } from "./lifecycle.js";

export function updateUI() {
    const p = game.personagem;

    atualizarLabel("nome", p.nome);
    atualizarLabel("idade", p.idade);
    atualizarLabel("fase-vida", obterFaseDaVida(p.idade).nome);
    atualizarLabel("dinheiro", formatarMoeda(p.dinheiro));
    atualizarLabel("saude", p.saude);
    atualizarLabel("felicidade", p.felicidade);
    atualizarLabel("estresse", p.estresse);

    atualizarBarra("saude", p.saude);
    atualizarBarra("felicidade", p.felicidade);
    atualizarBarra("estresse", p.estresse, "reversed");

    modifiersUI();
}

export function adicionarLog(texto, tipo = "neutro") {
    if (!texto) return;

    const entrada = {
        idade: game.personagem.idade,
        texto,
        tipo
    };

    game.personagem.historicoEventos.push(entrada);
    renderLog();
}

export function renderLog() {
    const logContainer = document.getElementById("log");
    if (!logContainer) return;

    logContainer.innerHTML = "";
    let ultimaIdade = null;

    for (const item of game.personagem.historicoEventos) {
        if (item.idade !== ultimaIdade) {
            const divisor = document.createElement("div");
            divisor.className = "log-age-header";
            divisor.textContent = `— ${item.idade} ${item.idade === 1 ? "ano" : "anos"} —`;
            logContainer.appendChild(divisor);
            ultimaIdade = item.idade;
        }

        const p = document.createElement("p");
        p.className = `log-entry log-${item.tipo || "neutro"}`;
        p.textContent = item.texto;
        logContainer.appendChild(p);
    }

    logContainer.scrollTop = logContainer.scrollHeight;
}

export function modifiersUI() {
    const container = document.getElementById("modifiers-list");
    if (!container) return;

    container.innerHTML = "";
    const ativos = Object.entries(game.modifiers);

    if (ativos.length === 0) {
        const vazio = document.createElement("span");
        vazio.className = "modifier-empty";
        vazio.textContent = "Nenhum modificador ativo";
        container.appendChild(vazio);
        return;
    }

    for (const [key, turnosRestantes] of ativos) {
        const def = modifiersData[key];
        const badge = document.createElement("span");
        badge.className = "modifier-chip";
        badge.title = def?.description ?? "Efeito temporário ativo";

        const nome = def?.name ?? key;
        const sufixo = turnosRestantes === 1 ? "ano" : "anos";
        badge.textContent = `${nome} (${turnosRestantes} ${sufixo})`;

        container.appendChild(badge);
    }
}

export function exibirResumoDaVida() {
    const p = game.personagem;

    atualizarLabel("resumo-nome", p.nome);
    atualizarLabel("resumo-causa", game.causaMorte ?? "Fim da jornada.");
    atualizarLabel("resumo-idade", `${p.idade} ${p.idade === 1 ? "ano" : "anos"}`);
    atualizarLabel("resumo-dinheiro", `R$ ${formatarMoeda(p.dinheiro)}`);
    atualizarLabel("resumo-educacao", obterTextoEducacao(p.educacaoFormal));
    atualizarLabel("resumo-arquetipo", calcularArquetipo(p));

    const marcosEl = document.getElementById("resumo-marcos");
    if (marcosEl) {
        marcosEl.innerHTML = "";
        const marcos = p.historicoEventos.filter((e) => e.tipo === "marco");
        const listaExibir = marcos.length > 0 ? marcos : p.historicoEventos.slice(-5);

        for (const item of listaExibir) {
            const li = document.createElement("li");
            li.textContent = `[${item.idade} anos] ${item.texto}`;
            marcosEl.appendChild(li);
        }
    }

    mostrarTela("gameover");
}

export function mostrarTela(tela) {
    const telas = {
        criacao: document.getElementById("creation-screen"),
        jogo: document.getElementById("game-container"),
        gameover: document.getElementById("gameover-screen")
    };

    for (const [chave, el] of Object.entries(telas)) {
        if (!el) continue;
        el.classList.toggle("hidden", chave !== tela);
    }
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR");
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
