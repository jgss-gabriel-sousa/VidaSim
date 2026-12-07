import { game } from "./data/gameData.js";
import { activitiesData } from "./data/activitiesData.js";
import { CURSOS_SUPERIORES } from "./data/educationData.js";
import { careersData, NIVEIS_CARREIRA } from "./data/careersData.js";
import { BENS_DISPONIVEIS, INVESTIMENTOS_CONFIG } from "./data/assetsData.js";
import { ACOES_RELACIONAMENTO, PAPEIS_RELACIONAMENTO } from "./data/relationshipsData.js";
import { modifiersData } from "./data/modifiersData.js";
import { clamp } from "./funcs.js";
import { isGamePaused } from "./gameTime.js";
import { obterFaseDaVida, obterTextoEducacao, calcularArquetipo } from "./lifecycle.js";
import { PADROES_DE_VIDA, temEnergia } from "./needs.js";
import { CUSTOS_ENERGIA_SOCIAL, obterParceiroAtual } from "./relationships.js";
import {
    calcularCustoDeVidaAnual,
    CUSTO_ENERGIA_PROMOCAO,
    obterSalarioAtual,
    verificarElegibilidadeCarreira,
    verificarElegibilidadeCurso
} from "./systems.js";

let snapshotStatusAnterior = null;

export function resetarTrackingStatus() {
    snapshotStatusAnterior = null;
}

function mostrarDeltaStatus(campo, delta, invertido = false, moeda = false) {
    if (!delta || typeof document === "undefined") return;
    const slot = document.getElementById(`delta-${campo}`);
    if (!slot) return;

    const positivo = invertido ? delta < 0 : delta > 0;
    const sinal = delta > 0 ? "+" : "-";
    const textoValor = moeda
        ? `R$ ${formatarMoeda(Math.abs(delta))}`
        : `${Math.abs(delta)}`;

    slot.innerHTML = "";
    const span = document.createElement("span");
    span.className = `delta-pop ${positivo ? "delta-up" : "delta-down"}`;
    span.textContent = `${sinal}${textoValor}`;
    slot.appendChild(span);
}

export function updateUI() {
    const p = game.personagem;

    if (snapshotStatusAnterior) {
        mostrarDeltaStatus("dinheiro", p.dinheiro - snapshotStatusAnterior.dinheiro, false, true);
        mostrarDeltaStatus("energia", p.energia - snapshotStatusAnterior.energia, false, false);
        mostrarDeltaStatus("saude", p.saude - snapshotStatusAnterior.saude, false, false);
        mostrarDeltaStatus("felicidade", p.felicidade - snapshotStatusAnterior.felicidade, false, false);
        mostrarDeltaStatus("diversao", p.diversao - snapshotStatusAnterior.diversao, false, false);
        mostrarDeltaStatus("social", p.social - snapshotStatusAnterior.social, false, false);
        mostrarDeltaStatus("estresse", p.estresse - snapshotStatusAnterior.estresse, true, false);
    }

    snapshotStatusAnterior = {
        dinheiro: p.dinheiro,
        energia: p.energia,
        saude: p.saude,
        felicidade: p.felicidade,
        diversao: p.diversao,
        social: p.social,
        estresse: p.estresse
    };

    atualizarLabel("nome", p.nome);
    atualizarLabel("idade", p.idade);
    atualizarLabel("fase-vida", obterFaseDaVida(p.idade).nome);
    atualizarLabel("educacao-resumo", p.educacaoAtual ? `${p.educacaoAtual.nome} (${p.educacaoAtual.anosRestantes}a)` : obterTextoEducacao(p.educacaoFormal));
    atualizarLabel(
        "carreira-resumo",
        p.aposentado
            ? "Aposentado"
            : p.carreira
                ? `${p.carreira.nome} (${NIVEIS_CARREIRA[p.carreira.nivelIndex]})`
                : "Sem emprego"
    );

    atualizarLabel("dinheiro", formatarMoeda(p.dinheiro));
    atualizarLabel("energia", p.energia);
    atualizarLabel("saude", p.saude);
    atualizarLabel("felicidade", p.felicidade);
    atualizarLabel("diversao", p.diversao);
    atualizarLabel("social", p.social);
    atualizarLabel("estresse", p.estresse);
    atualizarLabel("conforto-atual", p.confortoAtual);
    atualizarLabel("conforto-esperado", p.confortoEsperado);

    const confortoEl = document.getElementById("conforto-indicador");
    if (confortoEl) {
        confortoEl.style.color = p.confortoAtual < p.confortoEsperado ? "var(--danger)" : "var(--primary)";
    }

    atualizarLabel("stat-inteligencia", p.inteligencia);
    atualizarLabel("stat-carisma", p.carisma);
    atualizarLabel("stat-forca", p.forca);
    atualizarLabel("stat-vitalidade", p.vitalidade);

    atualizarBarra("energia", p.energia);
    atualizarBarra("saude", p.saude);
    atualizarBarra("felicidade", p.felicidade);
    atualizarBarra("diversao", p.diversao);
    atualizarBarra("social", p.social);
    atualizarBarra("estresse", p.estresse, "reversed");

    modifiersUI();
    renderPainelAtividades();
    renderPainelEducacao();
    renderPainelCarreira();
    renderPainelRelacoes();
    renderPainelFinancas();
    renderPainelAtributos();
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

function renderPainelAtividades() {
    const container = document.getElementById("tab-atividades");
    if (!container) return;

    const p = game.personagem;
    const travado = isGamePaused() || game.encerrado;
    container.innerHTML = "";

    for (const atv of activitiesData) {
        const disponivel = atv.disponivel();
        const custo = atv.custo();
        const custoEnergia = atv.custoEnergia ?? 15;
        const podePagar = p.dinheiro >= custo;
        const temEner = custoEnergia <= 0 || temEnergia(custoEnergia);
        const desabilitado = !disponivel || !podePagar || !temEner;

        const card = document.createElement("div");
        card.className = "panel-card";

        const custoTexto = custo > 0 ? `R$ ${formatarMoeda(custo)}` : "Grátis";
        const energiaTexto = custoEnergia > 0 ? `-${custoEnergia} ⚡` : "+⚡";
        card.innerHTML = `
            <div class="panel-card-header">
                <span>${atv.nome}</span>
                <span class="panel-card-meta">${custoTexto} · ${energiaTexto}</span>
            </div>
            <p class="panel-card-desc">${atv.descricao}</p>
        `;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "panel-action-btn";
        btn.dataset.action = "atividade";
        btn.dataset.id = atv.id;
        btn.dataset.baseDisabled = String(desabilitado);
        btn.disabled = travado || desabilitado;
        btn.textContent = !disponivel
            ? `Disponível aos ${atv.idadeMin}+ anos`
            : !podePagar
                ? "Saldo insuficiente"
                : !temEner
                    ? `Precisa de ${custoEnergia}% energia`
                    : custoEnergia > 0
                        ? `Realizar (-${custoEnergia} ⚡)`
                        : "Realizar (+⚡)";

        card.appendChild(btn);
        container.appendChild(card);
    }
}

function renderPainelEducacao() {
    const container = document.getElementById("tab-educacao");
    if (!container) return;

    const p = game.personagem;
    const travado = isGamePaused() || game.encerrado;
    container.innerHTML = "";

    const resumo = document.createElement("div");
    resumo.className = "panel-card";
    resumo.innerHTML = `
        <div class="panel-card-header">
            <span>Status Educacional</span>
            <span class="panel-card-meta">${obterTextoEducacao(p.educacaoFormal)}</span>
        </div>
        <p class="panel-card-desc">
            ${p.educacaoAtual
                ? `Cursando: <strong>${p.educacaoAtual.nome}</strong> (${p.educacaoAtual.anosRestantes} ano(s) restante(s)) · Desempenho: ${p.desempenhoEscolar}%`
                : "Nenhum curso em andamento no momento."}
        </p>
    `;
    container.appendChild(resumo);

    const titulo = document.createElement("div");
    titulo.className = "panel-section-title";
    titulo.textContent = "Cursos Técnicos e Superiores";
    container.appendChild(titulo);

    for (const curso of CURSOS_SUPERIORES) {
        const check = verificarElegibilidadeCurso(curso);
        const concluido = p.cursosConcluidos.includes(curso.id);
        const desabilitado = !check.elegivel;

        const card = document.createElement("div");
        card.className = "panel-card";
        card.innerHTML = `
            <div class="panel-card-header">
                <span>${curso.nome}</span>
                <span class="panel-card-meta">${curso.duracao}a · R$ ${formatarMoeda(curso.custoAnual)}/ano</span>
            </div>
            <p class="panel-card-desc">${concluido ? "Formação concluída." : check.elegivel ? "Elegível para matrícula." : check.motivo}</p>
        `;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "panel-action-btn";
        btn.dataset.action = "matricular";
        btn.dataset.id = curso.id;
        btn.dataset.baseDisabled = String(desabilitado);
        btn.disabled = travado || desabilitado;
        btn.textContent = concluido ? "Concluído" : "Matricular-se";

        card.appendChild(btn);
        container.appendChild(card);
    }
}

function renderPainelCarreira() {
    const container = document.getElementById("tab-carreira");
    if (!container) return;

    const p = game.personagem;
    const travado = isGamePaused() || game.encerrado;
    container.innerHTML = "";

    const atualCard = document.createElement("div");
    atualCard.className = "panel-card";

    if (p.aposentado) {
        atualCard.innerHTML = `
            <div class="panel-card-header">
                <span>Aposentado</span>
                <span class="panel-card-meta">R$ ${formatarMoeda(p.pensaoAnual)}/ano</span>
            </div>
            <p class="panel-card-desc">Você aproveita sua aposentadoria com pensão anual garantida.</p>
        `;
    } else if (p.carreira) {
        const cargo = NIVEIS_CARREIRA[p.carreira.nivelIndex];
        const salario = obterSalarioAtual();
        const maxCargo = p.carreira.nivelIndex >= NIVEIS_CARREIRA.length - 1;

        atualCard.innerHTML = `
            <div class="panel-card-header">
                <span>${p.carreira.nome} (${cargo})</span>
                <span class="panel-card-meta">R$ ${formatarMoeda(salario)}/ano</span>
            </div>
            <p class="panel-card-desc">Anos no cargo atual: ${p.carreira.anosNoCargo} · Estresse anual: +${p.carreira.estresseAnual}</p>
        `;

        const actionsRow = document.createElement("div");
        actionsRow.className = "panel-card-actions";

        const btnPromo = document.createElement("button");
        btnPromo.type = "button";
        btnPromo.className = "panel-action-btn";
        btnPromo.dataset.action = "promocao";
        const promoDis = maxCargo || !temEnergia(CUSTO_ENERGIA_PROMOCAO);
        btnPromo.dataset.baseDisabled = String(promoDis);
        btnPromo.disabled = travado || promoDis;
        btnPromo.textContent = maxCargo ? "Cargo Máximo" : `Pedir Promoção (-${CUSTO_ENERGIA_PROMOCAO} ⚡)`;
        actionsRow.appendChild(btnPromo);

        const btnDem = document.createElement("button");
        btnDem.type = "button";
        btnDem.className = "panel-action-btn danger";
        btnDem.dataset.action = "demissao";
        btnDem.dataset.baseDisabled = "false";
        btnDem.disabled = travado;
        btnDem.textContent = "Pedir Demissão";
        actionsRow.appendChild(btnDem);

        if (p.idade >= 60) {
            const btnApos = document.createElement("button");
            btnApos.type = "button";
            btnApos.className = "panel-action-btn secondary";
            btnApos.dataset.action = "aposentar";
            btnApos.dataset.baseDisabled = "false";
            btnApos.disabled = travado;
            btnApos.textContent = "Aposentar-se";
            actionsRow.appendChild(btnApos);
        }

        atualCard.appendChild(actionsRow);
    } else {
        atualCard.innerHTML = `
            <div class="panel-card-header">
                <span>Sem Emprego Atual</span>
            </div>
            <p class="panel-card-desc">${p.idade < 18 ? "O mercado de trabalho abre aos 18 anos." : "Escolha uma carreira elegível abaixo para começar."}</p>
        `;

        if (p.idade >= 60) {
            const btnApos = document.createElement("button");
            btnApos.type = "button";
            btnApos.className = "panel-action-btn secondary";
            btnApos.dataset.action = "aposentar";
            btnApos.dataset.baseDisabled = "false";
            btnApos.disabled = travado;
            btnApos.textContent = "Aposentar-se";
            atualCard.appendChild(btnApos);
        }
    }

    container.appendChild(atualCard);

    if (!p.aposentado) {
        const titulo = document.createElement("div");
        titulo.className = "panel-section-title";
        titulo.textContent = "Vagas Disponíveis";
        container.appendChild(titulo);

        for (const carreira of careersData) {
            const check = verificarElegibilidadeCarreira(carreira);
            const jaNessa = p.carreira?.id === carreira.id;
            const desabilitado = !check.elegivel || jaNessa;

            const card = document.createElement("div");
            card.className = "panel-card";
            card.innerHTML = `
                <div class="panel-card-header">
                    <span>${carreira.nome}</span>
                    <span class="panel-card-meta">R$ ${formatarMoeda(carreira.salarios[0])}/ano</span>
                </div>
                <p class="panel-card-desc">${jaNessa ? "Seu emprego atual." : check.elegivel ? "Você atende aos requisitos." : check.motivo}</p>
            `;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "panel-action-btn";
            btn.dataset.action = "contratar";
            btn.dataset.id = carreira.id;
            btn.dataset.baseDisabled = String(desabilitado);
            btn.disabled = travado || desabilitado;
            btn.textContent = jaNessa ? "Emprego Atual" : "Candidatar-se";

            card.appendChild(btn);
            container.appendChild(card);
        }
    }
}

function renderPainelRelacoes() {
    const container = document.getElementById("tab-relacoes");
    if (!container) return;

    const p = game.personagem;
    const travado = isGamePaused() || game.encerrado;
    const parceiro = obterParceiroAtual();
    container.innerHTML = "";

    // Ações sociais globais
    const socialCard = document.createElement("div");
    socialCard.className = "panel-card";
    socialCard.innerHTML = `
        <div class="panel-card-header">
            <span>Vida Social</span>
            <span class="panel-card-meta">${p.relacionamentos.filter((r) => r.vivo).length} vínculo(s)</span>
        </div>
    `;

    const socialRow = document.createElement("div");
    socialRow.className = "panel-card-actions";

    const btnAmigo = document.createElement("button");
    btnAmigo.type = "button";
    btnAmigo.className = "panel-action-btn";
    btnAmigo.dataset.action = "conhecer-amigo";
    const disAmigo = p.idade < 5 || !temEnergia(CUSTOS_ENERGIA_SOCIAL.conhecerAmigo);
    btnAmigo.dataset.baseDisabled = String(disAmigo);
    btnAmigo.disabled = travado || disAmigo;
    btnAmigo.textContent = `Fazer Amigo (-${CUSTOS_ENERGIA_SOCIAL.conhecerAmigo} ⚡)`;
    socialRow.appendChild(btnAmigo);

    if (!parceiro) {
        const btnPar = document.createElement("button");
        btnPar.type = "button";
        btnPar.className = "panel-action-btn";
        btnPar.dataset.action = "conhecer-parceiro";
        const disPar = p.idade < 15 || !temEnergia(CUSTOS_ENERGIA_SOCIAL.conhecerParceiro);
        btnPar.dataset.baseDisabled = String(disPar);
        btnPar.disabled = travado || disPar;
        btnPar.textContent = `Conhecer Alguém (-${CUSTOS_ENERGIA_SOCIAL.conhecerParceiro} ⚡)`;
        socialRow.appendChild(btnPar);
    } else {
        if (parceiro.papel === "parceiro") {
            const btnCasar = document.createElement("button");
            btnCasar.type = "button";
            btnCasar.className = "panel-action-btn";
            btnCasar.dataset.action = "casar";
            const disCasar = p.idade < 18 || parceiro.afinidade < 75 || !temEnergia(CUSTOS_ENERGIA_SOCIAL.casar);
            btnCasar.dataset.baseDisabled = String(disCasar);
            btnCasar.disabled = travado || disCasar;
            btnCasar.textContent = `Casar (-${CUSTOS_ENERGIA_SOCIAL.casar} ⚡)`;
            socialRow.appendChild(btnCasar);
        }

        const btnFilho = document.createElement("button");
        btnFilho.type = "button";
        btnFilho.className = "panel-action-btn secondary";
        btnFilho.dataset.action = "ter-filho";
        const disFilho = p.idade < 18 || p.idade > 55 || !temEnergia(CUSTOS_ENERGIA_SOCIAL.terFilho);
        btnFilho.dataset.baseDisabled = String(disFilho);
        btnFilho.disabled = travado || disFilho;
        btnFilho.textContent = `Ter Filho(a) (-${CUSTOS_ENERGIA_SOCIAL.terFilho} ⚡)`;
        socialRow.appendChild(btnFilho);
    }

    socialCard.appendChild(socialRow);
    container.appendChild(socialCard);

    const vivos = p.relacionamentos.filter((r) => r.vivo);
    for (const npc of vivos) {
        const papelLabel = PAPEIS_RELACIONAMENTO[npc.papel] ?? npc.papel;
        const card = document.createElement("div");
        card.className = "panel-card";
        card.innerHTML = `
            <div class="panel-card-header">
                <span>${npc.nome}</span>
                <span class="panel-card-meta">${papelLabel} · ${npc.idade}a</span>
            </div>
            <p class="panel-card-desc">Afinidade: <strong>${npc.afinidade}%</strong></p>
        `;

        const row = document.createElement("div");
        row.className = "panel-card-actions";

        for (const acao of ACOES_RELACIONAMENTO) {
            const custo = p.idade < 18 && acao.custo > 0 ? 0 : acao.custo;
            const custoEner = acao.custoEnergia ?? 10;
            const dis = !temEnergia(custoEner) || p.dinheiro < custo;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = acao.id === "discutir" ? "panel-action-btn danger" : "panel-action-btn";
            btn.dataset.action = "interagir-npc";
            btn.dataset.id = npc.id;
            btn.dataset.tipo = acao.id;
            btn.dataset.baseDisabled = String(dis);
            btn.disabled = travado || dis;
            btn.textContent = custo > 0 ? `${acao.nome} (R$${custo} · -${custoEner}⚡)` : `${acao.nome} (-${custoEner}⚡)`;
            row.appendChild(btn);
        }

        card.appendChild(row);
        container.appendChild(card);
    }
}

function renderPainelFinancas() {
    const container = document.getElementById("tab-financas");
    if (!container) return;

    const p = game.personagem;
    const travado = isGamePaused() || game.encerrado;
    const custoVida = calcularCustoDeVidaAnual();
    container.innerHTML = "";

    const resumo = document.createElement("div");
    resumo.className = "panel-card";
    resumo.innerHTML = `
        <div class="panel-card-header">
            <span>Resumo Financeiro</span>
            <span class="panel-card-meta">Custo: R$ ${formatarMoeda(custoVida)}/ano</span>
        </div>
        <p class="panel-card-desc">
            Saldo: <strong>R$ ${formatarMoeda(p.dinheiro)}</strong> ·
            Renda Fixa: <strong>R$ ${formatarMoeda(p.investimentos.rendaFixa)}</strong> ·
            Ações: <strong>R$ ${formatarMoeda(p.investimentos.acoes)}</strong>
        </p>
    `;
    container.appendChild(resumo);

    // Seletor de Padrão de Vida (Conforto)
    const padraoCard = document.createElement("div");
    padraoCard.className = "panel-card";
    const padraoAtual = PADROES_DE_VIDA[p.padraoVida] ?? PADROES_DE_VIDA.simples;
    padraoCard.innerHTML = `
        <div class="panel-card-header">
            <span>🛋️ Padrão de Vida: ${padraoAtual.nome}</span>
            <span class="panel-card-meta">Conforto ${p.confortoAtual}% (mín. ${p.confortoEsperado}%)</span>
        </div>
        <p class="panel-card-desc">${p.idade < 18 ? "Ajustável a partir dos 18 anos." : "Reduzir o padrão de conforto exige adaptação gradual ao longo dos anos."}</p>
    `;

    const padraoRow = document.createElement("div");
    padraoRow.className = "panel-card-actions";
    for (const cfg of Object.values(PADROES_DE_VIDA)) {
        const ativo = p.padraoVida === cfg.id;
        const dis = p.idade < 18 || ativo;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = ativo ? "panel-action-btn secondary" : "panel-action-btn";
        btn.dataset.action = "alterar-padrao";
        btn.dataset.id = cfg.id;
        btn.dataset.baseDisabled = String(dis);
        btn.disabled = travado || dis;
        btn.textContent = `${cfg.nome} (R$ ${formatarMoeda(cfg.custoAnualBase)})`;
        padraoRow.appendChild(btn);
    }
    padraoCard.appendChild(padraoRow);
    container.appendChild(padraoCard);

    const titInv = document.createElement("div");
    titInv.className = "panel-section-title";
    titInv.textContent = "Investimentos";
    container.appendChild(titInv);

    for (const [tipo, cfg] of Object.entries(INVESTIMENTOS_CONFIG)) {
        const saldoInv = p.investimentos[tipo] ?? 0;
        const card = document.createElement("div");
        card.className = "panel-card";
        card.innerHTML = `
            <div class="panel-card-header">
                <span>${cfg.nome}</span>
                <span class="panel-card-meta">R$ ${formatarMoeda(saldoInv)}</span>
            </div>
            <p class="panel-card-desc">${cfg.descricao}</p>
        `;

        const row = document.createElement("div");
        row.className = "panel-card-actions";

        const btnInv1k = document.createElement("button");
        btnInv1k.type = "button";
        btnInv1k.className = "panel-action-btn";
        btnInv1k.dataset.action = "investir";
        btnInv1k.dataset.tipo = tipo;
        btnInv1k.dataset.valor = "1000";
        const dis1k = p.dinheiro < 1000;
        btnInv1k.dataset.baseDisabled = String(dis1k);
        btnInv1k.disabled = travado || dis1k;
        btnInv1k.textContent = "+ R$ 1.000";
        row.appendChild(btnInv1k);

        const btnInv10k = document.createElement("button");
        btnInv10k.type = "button";
        btnInv10k.className = "panel-action-btn";
        btnInv10k.dataset.action = "investir";
        btnInv10k.dataset.tipo = tipo;
        btnInv10k.dataset.valor = "10000";
        const dis10k = p.dinheiro < 10000;
        btnInv10k.dataset.baseDisabled = String(dis10k);
        btnInv10k.disabled = travado || dis10k;
        btnInv10k.textContent = "+ R$ 10.000";
        row.appendChild(btnInv10k);

        const btnResg = document.createElement("button");
        btnResg.type = "button";
        btnResg.className = "panel-action-btn secondary";
        btnResg.dataset.action = "resgatar";
        btnResg.dataset.tipo = tipo;
        const disResg = saldoInv <= 0;
        btnResg.dataset.baseDisabled = String(disResg);
        btnResg.disabled = travado || disResg;
        btnResg.textContent = "Resgatar Tudo";
        row.appendChild(btnResg);

        card.appendChild(row);
        container.appendChild(card);
    }

    const titBens = document.createElement("div");
    titBens.className = "panel-section-title";
    titBens.textContent = "Patrimônio e Bens";
    container.appendChild(titBens);

    for (const bem of BENS_DISPONIVEIS) {
        const possui = p.bens.includes(bem.id);
        const podeComprar = !possui && p.dinheiro >= bem.preco;

        const card = document.createElement("div");
        card.className = "panel-card";
        card.innerHTML = `
            <div class="panel-card-header">
                <span>${bem.nome}</span>
                <span class="panel-card-meta">R$ ${formatarMoeda(bem.preco)}</span>
            </div>
            <p class="panel-card-desc">${bem.descricao} (Manutenção: R$ ${formatarMoeda(bem.custoAnual)}/ano)</p>
        `;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = possui ? "panel-action-btn secondary" : "panel-action-btn";
        btn.dataset.action = possui ? "vender-bem" : "comprar-bem";
        btn.dataset.id = bem.id;
        const dis = !possui && !podeComprar;
        btn.dataset.baseDisabled = String(dis);
        btn.disabled = travado || dis;
        btn.textContent = possui
            ? `Vender (R$ ${formatarMoeda(Math.floor(bem.preco * 0.7))})`
            : podeComprar
                ? "Comprar"
                : "Saldo insuficiente";

        card.appendChild(btn);
        container.appendChild(card);
    }
}

function renderPainelAtributos() {
    const container = document.getElementById("tab-atributos");
    if (!container) return;

    const p = game.personagem;
    container.innerHTML = "";

    const grupos = [
        {
            titulo: "Atributos Base",
            itens: [
                ["Força", p.forca],
                ["Vitalidade", p.vitalidade],
                ["Agilidade", p.agilidade],
                ["Carisma", p.carisma],
                ["Resiliência", p.resiliencia],
                ["Sabedoria", p.sabedoria],
                ["Inteligência", p.inteligencia],
                ["Aparência", p.aparencia]
            ]
        },
        {
            titulo: "Personalidade e Reputação",
            itens: [
                ["Ambição", p.ambicao],
                ["Ética", p.etica],
                ["Rebeldia", p.rebeldia],
                ["Fama", p.fama],
                ["Laço Familiar", p.relacionamentoPais]
            ]
        }
    ];

    for (const grupo of grupos) {
        const card = document.createElement("div");
        card.className = "panel-card";
        card.innerHTML = `<div class="panel-card-header"><span>${grupo.titulo}</span></div>`;

        for (const [nome, valor] of grupo.itens) {
            const row = document.createElement("div");
            row.className = "attr-row";
            row.innerHTML = `<span>${nome}</span><strong>${valor}/100</strong>`;
            card.appendChild(row);
        }

        container.appendChild(card);
    }
}

export function renderListaSlots(container, slots, modo = "carregar") {
    if (!container) return;
    container.innerHTML = "";

    for (const slot of slots) {
        const card = document.createElement("div");
        card.className = "slot-card";

        const info = document.createElement("div");
        info.className = "slot-info";

        const dataFmt = slot.savedAt
            ? new Date(slot.savedAt).toLocaleString("pt-BR", {
                dateStyle: "short",
                timeStyle: "short"
            })
            : "";

        info.innerHTML = `
            <span class="slot-title">${slot.label}</span>
            <span class="slot-meta">
                ${slot.ocupado
                    ? `${slot.resumo.nome} · ${slot.resumo.idade} anos · R$ ${formatarMoeda(slot.resumo.patrimonio)} (${dataFmt})`
                    : "Slot vazio"}
            </span>
        `;

        const btns = document.createElement("div");
        btns.className = "slot-buttons";

        if (modo === "salvar" && slot.id !== "autosave") {
            const btnSalvar = document.createElement("button");
            btnSalvar.type = "button";
            btnSalvar.className = "panel-action-btn";
            btnSalvar.dataset.slotAction = "salvar";
            btnSalvar.dataset.slotId = slot.id;
            btnSalvar.textContent = slot.ocupado ? "Sobrescrever" : "Salvar Aqui";
            btns.appendChild(btnSalvar);
        }

        if (slot.ocupado) {
            const btnCarregar = document.createElement("button");
            btnCarregar.type = "button";
            btnCarregar.className = "panel-action-btn secondary";
            btnCarregar.dataset.slotAction = "carregar";
            btnCarregar.dataset.slotId = slot.id;
            btnCarregar.textContent = "Carregar";
            btns.appendChild(btnCarregar);

            const btnApagar = document.createElement("button");
            btnApagar.type = "button";
            btnApagar.className = "panel-action-btn danger";
            btnApagar.dataset.slotAction = "apagar";
            btnApagar.dataset.slotId = slot.id;
            btnApagar.textContent = "Apagar";
            btns.appendChild(btnApagar);
        }

        card.appendChild(info);
        card.appendChild(btns);
        container.appendChild(card);
    }
}

export function renderConquistasModal(stats, lista) {
    const statsEl = document.getElementById("global-stats-summary");
    const gridEl = document.getElementById("achievements-grid");
    if (!statsEl || !gridEl) return;

    const totalDesbloqueadas = lista.filter((a) => a.desbloqueada).length;
    statsEl.innerHTML = `
        <div class="global-stat-box"><span>Vidas</span><strong>${stats.vidasJogadas}</strong></div>
        <div class="global-stat-box"><span>Maior Idade</span><strong>${stats.maiorIdade}a</strong></div>
        <div class="global-stat-box"><span>Recorde R$</span><strong>${formatarMoeda(stats.maiorPatrimonio)}</strong></div>
        <div class="global-stat-box"><span>Conquistas</span><strong>${totalDesbloqueadas}/${lista.length}</strong></div>
    `;

    gridEl.innerHTML = "";
    for (const ach of lista) {
        const item = document.createElement("div");
        item.className = `achievement-item${ach.desbloqueada ? " unlocked" : ""}`;
        item.innerHTML = `
            <div class="achievement-icon">${ach.desbloqueada ? ach.icone : "🔒"}</div>
            <div class="achievement-body">
                <strong>${ach.nome}</strong>
                <span>${ach.descricao}</span>
            </div>
        `;
        gridEl.appendChild(item);
    }
}

export function aplicarTema(tema) {
    if (typeof document === "undefined") return;
    const escuro = tema === "escuro";
    document.body.classList.toggle("theme-dark", escuro);
    const btn = document.getElementById("btn-toggle-tema");
    if (btn) {
        btn.textContent = escuro ? "☀️ Claro" : "🌙 Escuro";
    }
}

export function atualizarBotaoSom(ativo) {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("btn-toggle-som");
    if (btn) {
        btn.textContent = ativo ? "🔊 Som" : "🔇 Mudo";
    }
}

export function exibirResumoDaVida() {
    const p = game.personagem;
    const patrimonioTotal = p.dinheiro + (p.investimentos?.rendaFixa ?? 0) + (p.investimentos?.acoes ?? 0);

    atualizarLabel("resumo-nome", p.nome);
    atualizarLabel("resumo-causa", game.causaMorte ?? "Fim da jornada.");
    atualizarLabel("resumo-idade", `${p.idade} ${p.idade === 1 ? "ano" : "anos"}`);
    atualizarLabel("resumo-dinheiro", `R$ ${formatarMoeda(patrimonioTotal)}`);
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
        inicio: document.getElementById("home-screen"),
        criacao: document.getElementById("creation-screen"),
        jogo: document.getElementById("game-container"),
        gameover: document.getElementById("gameover-screen")
    };

    for (const [chave, el] of Object.entries(telas)) {
        if (!el) continue;
        el.classList.toggle("hidden", chave !== tela);
    }

    const btnInicio = document.getElementById("btn-header-inicio");
    const btnSalvar = document.getElementById("btn-header-salvar");
    btnInicio?.classList.toggle("hidden", tela === "inicio");
    btnSalvar?.classList.toggle("hidden", tela !== "jogo");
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
