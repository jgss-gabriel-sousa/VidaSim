import test from "node:test";
import assert from "node:assert/strict";

import { game, resetGame, SAVE_VERSION, serializarEstado, restaurarEstado } from "../resources/js/data/gameData.js";
import { eventsData } from "../resources/js/data/eventsData.js";
import { modifiersData } from "../resources/js/data/modifiersData.js";
import { clamp, definirAtributo, hasFlag, modificarAtributo, removeFlag, setFlag } from "../resources/js/funcs.js";
import { aplicarEnvelhecimentoAnual, calcularArquetipo, obterFaseDaVida, verificarMorte } from "../resources/js/lifecycle.js";
import {
    alterarPadraoVida,
    processarNecessidadesAnual,
    recarregarEnergiaAnual
} from "../resources/js/needs.js";
import {
    aposentarPersonagem,
    calcularCustoDeVidaAnual,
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
} from "../resources/js/systems.js";
import {
    casarComParceiro,
    conhecerAmigo,
    interagirRelacionamento,
    processarRelacionamentosAnual,
    terFilho
} from "../resources/js/relationships.js";
import {
    carregarDoSlot,
    carregarPreferencias,
    listarSlots,
    obterUltimoSaveId,
    removerSlot,
    salvarNoSlot,
    salvarPreferencias
} from "../resources/js/storage.js";
import {
    obterResumoConquistas,
    registrarFimDeVidaEstatisticas,
    verificarConquistas
} from "../resources/js/achievements.js";

test("Utilitários: clamp, atributos percentuais e flags", () => {
    resetGame({ nome: "Teste Base" });
    assert.equal(clamp(150, 0, 100), 100);
    assert.equal(clamp(-20, 0, 100), 0);

    modificarAtributo("saude", 50);
    assert.equal(game.personagem.saude, 100);
    modificarAtributo("saude", -200);
    assert.equal(game.personagem.saude, 0);

    definirAtributo("felicidade", 130);
    assert.equal(game.personagem.felicidade, 100);

    setFlag("testeFlag");
    assert.equal(hasFlag("testeFlag"), true);
    removeFlag("testeFlag");
    assert.equal(hasFlag("testeFlag"), false);
});

test("Ciclo de vida: fases, envelhecimento, morte e arquétipo", () => {
    resetGame({ nome: "Maria Vida" });
    assert.equal(obterFaseDaVida(0).id, "infancia");
    assert.equal(obterFaseDaVida(14).id, "adolescencia");
    assert.equal(obterFaseDaVida(22).id, "jovem_adulto");
    assert.equal(obterFaseDaVida(45).id, "adulto");
    assert.equal(obterFaseDaVida(70).id, "idoso");

    const logs = aplicarEnvelhecimentoAnual(11, 12);
    assert.ok(logs.some((l) => l.tipo === "marco" && l.texto.includes("Adolescência")));

    game.personagem.saude = 0;
    assert.equal(verificarMorte().morreu, true);

    game.personagem.saude = 80;
    game.personagem.idade = 110;
    assert.equal(verificarMorte().morreu, true);
    assert.equal(calcularArquetipo(game.personagem), "Lenda Centenária");
});

test("Educação, Carreira e Balanceamento Financeiro", () => {
    resetGame({ nome: "Lucas Dev", origem: "estudioso" });
    game.personagem.inteligencia = 80;

    for (let idade = 6; idade <= 18; idade++) {
        game.personagem.idade = idade;
        processarEducacaoAnual();
    }
    assert.equal(game.personagem.educacaoFormal, 1);
    assert.equal(hasFlag("concluiuEnsinoMedio"), true);

    // Matrícula em Tecnologia e custo reduzido para estudante jovem
    const mat = matricularCurso("tecnologia");
    assert.equal(mat.ok, true);
    const custoEstudante = calcularCustoDeVidaAnual();
    assert.equal(custoEstudante, 3600);

    for (let i = 0; i < 4; i++) processarEducacaoAnual();
    assert.equal(game.personagem.educacaoFormal, 3);
    assert.ok(game.personagem.cursosConcluidos.includes("tecnologia"));

    // Carreira e salário
    game.personagem.idade = 23;
    const custoAdultoAluguel = calcularCustoDeVidaAnual();
    assert.equal(custoAdultoAluguel, 15600);

    assert.equal(contratarCarreira("desenvolvedor").ok, true);
    const saldoAntes = game.personagem.dinheiro;
    processarCarreiraAnual();
    assert.ok(game.personagem.dinheiro > saldoAntes);

    recarregarEnergiaAnual();
    assert.equal(pedirPromocao().ok, true);
    assert.equal(pedirDemissao().ok, true);
    assert.equal(game.personagem.carreira, null);

    // Bens e Investimentos
    game.personagem.dinheiro = 300000;
    assert.equal(comprarBem("apartamento").ok, true);
    assert.ok(calcularCustoDeVidaAnual() < custoAdultoAluguel);
    assert.equal(investir("rendaFixa", 10000).ok, true);
    processarEconomiaAnual();
    assert.ok(game.personagem.investimentos.rendaFixa > 10000);
    assert.equal(resgatarInvestimento("rendaFixa", "tudo").ok, true);
    assert.equal(venderBem("apartamento").ok, true);

    // Aposentadoria
    game.personagem.idade = 60;
    assert.equal(aposentarPersonagem().ok, true);
    assert.equal(game.personagem.aposentado, true);
});

test("Atividades e Relacionamentos", () => {
    resetGame({ nome: "Ana Costa" });
    assert.ok(game.personagem.relacionamentos.length >= 2);

    game.personagem.idade = 20;
    game.personagem.dinheiro = 500;
    game.personagem.energia = 100;

    assert.equal(executarAtividade("loteria").ok, true);
    assert.equal(hasFlag("apostouNaLoteria"), true);
    assert.equal(conhecerAmigo().ok, true);

    game.personagem.energia = 100;
    game.personagem.relacionamentos.push({
        id: "par_teste",
        nome: "Pedro Lima",
        papel: "parceiro",
        idade: 21,
        afinidade: 85,
        vivo: true
    });

    assert.equal(casarComParceiro().ok, true);
    assert.equal(hasFlag("casado"), true);
    assert.equal(terFilho().ok, true);

    const mae = game.personagem.relacionamentos.find((r) => r.papel === "mae");
    const idadeMae = mae.idade;
    assert.equal(interagirRelacionamento(mae.id, "conversar").ok, true);
    processarRelacionamentosAnual();
    assert.equal(mae.idade, idadeMae + 1);
});

test("Integridade do catálogo de eventos (40+ eventos)", () => {
    resetGame({ nome: "Verificador Eventos" });
    const chaves = Object.keys(eventsData);
    assert.ok(chaves.length >= 40, `Esperado >= 40 eventos, encontrado ${chaves.length}`);

    for (const k of chaves) {
        const evt = eventsData[k];
        assert.equal(typeof evt.title, "string");
        assert.equal(typeof evt.message, "string");
        if (evt.modifier) {
            assert.ok(modifiersData[evt.modifier], `Modificador inválido em ${k}: ${evt.modifier}`);
        }
        if (evt.condition) {
            assert.equal(typeof evt.condition(), "boolean");
        }
    }
});

test("Persistência Save/Load, Preferências e Conquistas Globais", async () => {
    resetGame({ nome: "Sofia Save" });
    game.personagem.idade = 100;
    game.personagem.dinheiro = 1200000;

    const novas = await verificarConquistas();
    assert.ok(novas.some((a) => a.id === "milionario"));
    assert.ok(novas.some((a) => a.id === "centenario"));

    await registrarFimDeVidaEstatisticas();
    const { stats, lista } = await obterResumoConquistas();
    assert.ok(stats.vidasJogadas >= 1);
    assert.ok(stats.maiorIdade >= 100);
    assert.ok(lista.find((a) => a.id === "milionario").desbloqueada);

    const saved = await salvarNoSlot("slot2");
    assert.equal(saved.ok, true);
    assert.equal(await obterUltimoSaveId(), "slot2");

    const snap = serializarEstado();
    assert.equal(snap.version, SAVE_VERSION);
    assert.equal(restaurarEstado({ version: 1, state: snap.state }), false);
    resetGame({ nome: "Temporario" });
    assert.equal(restaurarEstado(snap), true);
    assert.equal(game.personagem.nome, "Sofia Save");

    const loaded = await carregarDoSlot("slot2");
    assert.equal(loaded.ok, true);
    assert.equal(game.personagem.dinheiro, 1200000);

    await removerSlot("slot2");
    const slots = await listarSlots();
    assert.equal(slots.find((s) => s.id === "slot2").ocupado, false);

    await salvarPreferencias({ tema: "escuro", somAtivo: false });
    const prefs = await carregarPreferencias();
    assert.equal(prefs.tema, "escuro");
    assert.equal(prefs.somAtivo, false);
});

test("Sistema de Necessidades: Energia, Conforto (inércia), Diversão e Social", () => {
    resetGame({ nome: "Clara Necessidades" });
    game.personagem.idade = 25;
    game.personagem.energia = 15;

    // Energia substitui pontos de ação: estudar exige 25 de energia
    assert.equal(executarAtividade("estudar").ok, false);
    assert.equal(executarAtividade("descansar").ok, true);
    assert.ok(game.personagem.energia > 15);

    // Conforto: subir é rápido, reduzir é demorado e causa insatisfação
    assert.equal(alterarPadraoVida("luxuoso").ok, true);
    assert.equal(game.personagem.confortoAtual, 92);
    const esperadoAntes = game.personagem.confortoEsperado;
    processarNecessidadesAnual();
    const subida = game.personagem.confortoEsperado - esperadoAntes;
    assert.ok(subida >= 10, "confortoEsperado deve subir rapidamente");

    // Reduzir para econômico: esperado cai devagar (<= 4 por ano) e penaliza felicidade
    game.personagem.confortoEsperado = 80;
    game.personagem.felicidade = 80;
    assert.equal(alterarPadraoVida("economico").ok, true);
    assert.equal(game.personagem.confortoAtual, 25);
    const logsQueda = processarNecessidadesAnual();
    assert.equal(game.personagem.confortoEsperado, 76);
    assert.ok(game.personagem.felicidade < 80);
    assert.ok(logsQueda.some((l) => l.tipo === "negativo" && l.texto.includes("conforto")));

    // Diversão baixa -> Monotonia; Social baixo -> Solidão
    game.personagem.diversao = 10;
    game.personagem.social = 10;
    processarNecessidadesAnual();
    assert.ok(game.modifiers.monotonia > 0, "deve ativar modificador monotonia");
    assert.ok(game.modifiers.solidao > 0, "deve ativar modificador solidao");

    // Recuperar diversão e social remove os modificadores
    game.personagem.energia = 100;
    game.personagem.dinheiro = 1000;
    game.personagem.diversao = 55;
    game.personagem.social = 55;
    assert.equal(executarAtividade("sairAmigos").ok, true);
    assert.equal(game.modifiers.monotonia, undefined);
    assert.equal(game.modifiers.solidao, undefined);
});
