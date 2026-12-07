import { game } from "./data/gameData.js";
import { activitiesData } from "./data/activitiesData.js";
import { CURSOS_SUPERIORES } from "./data/educationData.js";
import { careersData, NIVEIS_CARREIRA } from "./data/careersData.js";
import { BENS_DISPONIVEIS, INVESTIMENTOS_CONFIG } from "./data/assetsData.js";
import { definirAtributo, modificarAtributo, rand, setFlag } from "./funcs.js";
import {
    atualizarConfortoAtual,
    consumirEnergia,
    PADROES_DE_VIDA,
    sincronizarModificadoresNecessidades,
    temEnergia
} from "./needs.js";

export const CUSTO_ENERGIA_PROMOCAO = 20;

// --- Atividades (consumindo Energia) ---
export function executarAtividade(activityId) {
    const p = game.personagem;
    const atividade = activitiesData.find((a) => a.id === activityId);
    if (!atividade) return { ok: false, motivo: "Atividade não encontrada." };
    if (!atividade.disponivel()) {
        return { ok: false, motivo: "Atividade indisponível no momento." };
    }

    const custoEnergia = atividade.custoEnergia ?? 15;
    if (custoEnergia > 0 && !temEnergia(custoEnergia)) {
        return { ok: false, motivo: `Energia insuficiente (requer ${custoEnergia}% de energia).` };
    }

    const custo = atividade.custo();
    if (custo > 0 && p.dinheiro < custo) {
        return { ok: false, motivo: `Dinheiro insuficiente (necessário R$ ${custo.toLocaleString("pt-BR")}).` };
    }

    if (custo > 0) {
        modificarAtributo("dinheiro", -custo);
    }

    consumirEnergia(custoEnergia);
    const resultado = atividade.executar();
    const extraLogs = sincronizarModificadoresNecessidades();
    return { ok: true, log: resultado, extraLogs };
}

// --- 2.3 Educação Formal ---
export function verificarElegibilidadeCurso(curso) {
    const p = game.personagem;
    if (p.idade < 18 || p.educacaoFormal < 1) {
        return { elegivel: false, motivo: "Requer Ensino Médio concluído (18+ anos)." };
    }
    if (p.educacaoAtual) {
        return { elegivel: false, motivo: "Você já está cursando uma formação." };
    }
    if (p.cursosConcluidos.includes(curso.id)) {
        return { elegivel: false, motivo: "Você já concluiu este curso." };
    }
    for (const [attr, min] of Object.entries(curso.requisitos ?? {})) {
        if ((p[attr] ?? 0) < min) {
            return { elegivel: false, motivo: `Requer ${attr} >= ${min}.` };
        }
    }
    return { elegivel: true, motivo: "" };
}

export function matricularCurso(cursoId) {
    const curso = CURSOS_SUPERIORES.find((c) => c.id === cursoId);
    if (!curso) return { ok: false, motivo: "Curso não encontrado." };

    const check = verificarElegibilidadeCurso(curso);
    if (!check.elegivel) return { ok: false, motivo: check.motivo };

    game.personagem.educacaoAtual = {
        id: curso.id,
        nome: curso.nome,
        tipo: "superior",
        anosRestantes: curso.duracao,
        duracaoTotal: curso.duracao,
        custoAnual: curso.custoAnual,
        nivelConcluido: curso.nivelConcluido
    };

    return {
        ok: true,
        log: {
            texto: `Você se matriculou em ${curso.nome} (${curso.duracao} anos, R$ ${curso.custoAnual.toLocaleString("pt-BR")}/ano).`,
            tipo: "marco"
        }
    };
}

export function processarEducacaoAnual() {
    const p = game.personagem;
    const logs = [];

    // Progressão automática da educação básica
    if (p.idade === 6 && !p.educacaoAtual) {
        p.educacaoAtual = {
            id: "fundamental",
            nome: "Ensino Fundamental",
            tipo: "basico",
            anosRestantes: 9,
            duracaoTotal: 9,
            custoAnual: 0,
            nivelConcluido: 0
        };
        logs.push({ texto: "Você começou o Ensino Fundamental.", tipo: "marco" });
        return logs;
    }

    if (!p.educacaoAtual) return logs;

    // Ajuste anual de desempenho escolar baseado em inteligência e estresse
    const deltaDesempenho = (p.inteligencia >= 65 ? 3 : 0) - (p.estresse >= 75 ? 6 : 0) + rand(-2, 2);
    modificarAtributo("desempenhoEscolar", deltaDesempenho);

    // Mensalidade de cursos superiores/técnicos
    if (p.educacaoAtual.custoAnual > 0) {
        modificarAtributo("dinheiro", -p.educacaoAtual.custoAnual);
        modificarAtributo("inteligencia", rand(1, 3));
        modificarAtributo("sabedoria", rand(1, 2));
        modificarAtributo("estresse", rand(3, 6));
    }

    p.educacaoAtual.anosRestantes--;

    if (p.educacaoAtual.anosRestantes <= 0) {
        const concluido = p.educacaoAtual;
        p.educacaoAtual = null;

        if (concluido.id === "fundamental") {
            p.educacaoAtual = {
                id: "medio",
                nome: "Ensino Médio",
                tipo: "basico",
                anosRestantes: 3,
                duracaoTotal: 3,
                custoAnual: 0,
                nivelConcluido: 1
            };
            logs.push({ texto: "Você concluiu o Ensino Fundamental e ingressou no Ensino Médio.", tipo: "marco" });
        } else if (concluido.id === "medio") {
            if (p.educacaoFormal < 1) {
                definirAtributo("educacaoFormal", 1);
            }
            setFlag("concluiuEnsinoMedio", true);
            logs.push({ texto: "Você se formou no Ensino Médio! Agora pode cursar faculdade ou buscar novas carreiras.", tipo: "marco" });
        } else {
            if (concluido.nivelConcluido > p.educacaoFormal) {
                definirAtributo("educacaoFormal", concluido.nivelConcluido);
            }
            if (!p.cursosConcluidos.includes(concluido.id)) {
                p.cursosConcluidos.push(concluido.id);
            }
            setFlag(`formado_${concluido.id}`, true);
            modificarAtributo("felicidade", 12);
            logs.push({ texto: `Parabéns! Você se formou em ${concluido.nome}!`, tipo: "marco" });
        }
    }

    return logs;
}

// --- 2.4 Carreira e Empregos ---
export function obterSalarioAtual() {
    const c = game.personagem.carreira;
    if (!c) return 0;
    const def = careersData.find((item) => item.id === c.id);
    return def?.salarios?.[c.nivelIndex] ?? 0;
}

export function verificarElegibilidadeCarreira(carreira) {
    const p = game.personagem;
    if (p.aposentado) {
        return { elegivel: false, motivo: "Você já está aposentado." };
    }
    if (p.idade < carreira.idadeMin) {
        return { elegivel: false, motivo: `Idade mínima: ${carreira.idadeMin} anos.` };
    }

    const atendeAlternativo =
        carreira.requisitosAlternativos &&
        Object.entries(carreira.requisitosAlternativos).every(([attr, min]) => (p[attr] ?? 0) >= min);

    if (!atendeAlternativo) {
        if (p.educacaoFormal < carreira.educacaoMin) {
            return { elegivel: false, motivo: "Formação educacional insuficiente." };
        }
        if (carreira.cursosAceitos && !carreira.cursosAceitos.some((c) => p.cursosConcluidos.includes(c))) {
            return { elegivel: false, motivo: "Requer formação específica na área." };
        }
    }

    for (const [attr, min] of Object.entries(carreira.requisitos ?? {})) {
        if ((p[attr] ?? 0) < min) {
            return { elegivel: false, motivo: `Requer ${attr} >= ${min}.` };
        }
    }

    return { elegivel: true, motivo: "" };
}

export function contratarCarreira(carreiraId) {
    const carreira = careersData.find((c) => c.id === carreiraId);
    if (!carreira) return { ok: false, motivo: "Carreira não encontrada." };

    const check = verificarElegibilidadeCarreira(carreira);
    if (!check.elegivel) return { ok: false, motivo: check.motivo };

    game.personagem.carreira = {
        id: carreira.id,
        nome: carreira.nome,
        nivelIndex: 0,
        anosNoCargo: 0,
        estresseAnual: carreira.estresseAnual
    };

    const salario = carreira.salarios[0];
    return {
        ok: true,
        log: {
            texto: `Você começou a trabalhar como ${carreira.nome} (${NIVEIS_CARREIRA[0]}) com salário anual de R$ ${salario.toLocaleString("pt-BR")}.`,
            tipo: "marco"
        }
    };
}

export function pedirPromocao() {
    const p = game.personagem;
    if (!p.carreira) return { ok: false, motivo: "Você não possui um emprego atual." };
    if (p.carreira.nivelIndex >= NIVEIS_CARREIRA.length - 1) {
        return { ok: false, motivo: "Você já atingiu o cargo máximo nesta carreira." };
    }
    if (!temEnergia(CUSTO_ENERGIA_PROMOCAO)) {
        return { ok: false, motivo: `Energia insuficiente (requer ${CUSTO_ENERGIA_PROMOCAO}% de energia).` };
    }

    consumirEnergia(CUSTO_ENERGIA_PROMOCAO);
    const chanceBase = 20 + p.carreira.anosNoCargo * 12 + Math.floor((p.inteligencia + p.carisma) / 6);
    const chance = Math.min(85, chanceBase);

    if (rand(1, 100) <= chance) {
        p.carreira.nivelIndex++;
        p.carreira.anosNoCargo = 0;
        const novoCargo = NIVEIS_CARREIRA[p.carreira.nivelIndex];
        const novoSalario = obterSalarioAtual();
        modificarAtributo("felicidade", 10);
        return {
            ok: true,
            promovido: true,
            log: {
                texto: `Promoção conquistada! Agora você é ${p.carreira.nome} ${novoCargo} (R$ ${novoSalario.toLocaleString("pt-BR")}/ano).`,
                tipo: "marco"
            }
        };
    }

    modificarAtributo("estresse", 6);
    modificarAtributo("felicidade", -4);
    return {
        ok: true,
        promovido: false,
        log: {
            texto: "Seu pedido de promoção foi recusado desta vez. Continue ganhando experiência.",
            tipo: "negativo"
        }
    };
}

export function pedirDemissao() {
    const p = game.personagem;
    if (!p.carreira) return { ok: false, motivo: "Você não possui emprego atual." };

    const nomeAnterior = p.carreira.nome;
    p.carreira = null;
    modificarAtributo("estresse", -10);
    return {
        ok: true,
        log: {
            texto: `Você pediu demissão do cargo de ${nomeAnterior}.`,
            tipo: "neutro"
        }
    };
}

export function aposentarPersonagem() {
    const p = game.personagem;
    if (p.aposentado) return { ok: false, motivo: "Você já está aposentado." };
    if (p.idade < 60) return { ok: false, motivo: "Aposentadoria disponível a partir dos 60 anos." };

    const salarioAtual = obterSalarioAtual();
    const pensao = Math.max(18000, Math.floor(salarioAtual * 0.65));
    p.aposentado = true;
    p.pensaoAnual = pensao;
    p.carreira = null;
    modificarAtributo("estresse", -25);
    modificarAtributo("felicidade", 15);

    return {
        ok: true,
        log: {
            texto: `Você se aposentou! Receberá pensão anual de R$ ${pensao.toLocaleString("pt-BR")}.`,
            tipo: "marco"
        }
    };
}

export function processarCarreiraAnual() {
    const p = game.personagem;
    const logs = [];

    if (p.aposentado && p.pensaoAnual > 0) {
        modificarAtributo("dinheiro", p.pensaoAnual);
        logs.push({
            texto: `Você recebeu sua aposentadoria anual de R$ ${p.pensaoAnual.toLocaleString("pt-BR")}.`,
            tipo: "positivo"
        });
        return logs;
    }

    if (p.carreira) {
        const salario = obterSalarioAtual();
        modificarAtributo("dinheiro", salario);
        modificarAtributo("estresse", p.carreira.estresseAnual);
        p.carreira.anosNoCargo++;
        logs.push({
            texto: `Salário recebido (${p.carreira.nome} ${NIVEIS_CARREIRA[p.carreira.nivelIndex]}): +R$ ${salario.toLocaleString("pt-BR")}.`,
            tipo: "positivo"
        });
    }

    return logs;
}

// --- 2.5 Economia Pessoal, Bens e Investimentos ---
export function possuiMoradiaPropria() {
    return game.personagem.bens.some((id) => {
        const bem = BENS_DISPONIVEIS.find((b) => b.id === id);
        return bem?.eliminaAluguel === true;
    });
}

export function calcularCustoDeVidaAnual() {
    const p = game.personagem;
    if (p.idade < 18) return 0;

    // Estudantes jovens (18–22) recebem apoio familiar na moradia caso não tenham imóvel próprio
    const apoioFamiliarMoradia = p.idade <= 22 && Boolean(p.educacaoAtual);
    const padrao = PADROES_DE_VIDA[p.padraoVida] ?? PADROES_DE_VIDA.simples;
    const basePadrao = padrao.custoAnualBase;
    const alimentacaoEContas = apoioFamiliarMoradia ? Math.round(basePadrao * 0.5) : basePadrao;
    const aluguel = possuiMoradiaPropria() || apoioFamiliarMoradia ? 0 : 8400;
    let manutencaoBens = 0;

    for (const id of p.bens) {
        const bem = BENS_DISPONIVEIS.find((b) => b.id === id);
        if (bem) manutencaoBens += bem.custoAnual;
    }

    return alimentacaoEContas + aluguel + manutencaoBens;
}

export function comprarBem(bemId) {
    const p = game.personagem;
    const bem = BENS_DISPONIVEIS.find((b) => b.id === bemId);
    if (!bem) return { ok: false, motivo: "Bem não encontrado." };
    if (p.bens.includes(bemId)) return { ok: false, motivo: "Você já possui este bem." };
    if (p.dinheiro < bem.preco) {
        return { ok: false, motivo: `Dinheiro insuficiente (R$ ${bem.preco.toLocaleString("pt-BR")}).` };
    }

    modificarAtributo("dinheiro", -bem.preco);
    p.bens.push(bemId);
    atualizarConfortoAtual();
    modificarAtributo("felicidade", 8);

    return {
        ok: true,
        log: {
            texto: `Você comprou: ${bem.nome} por R$ ${bem.preco.toLocaleString("pt-BR")}.`,
            tipo: "marco"
        }
    };
}

export function venderBem(bemId) {
    const p = game.personagem;
    const idx = p.bens.indexOf(bemId);
    if (idx === -1) return { ok: false, motivo: "Você não possui este bem." };

    const bem = BENS_DISPONIVEIS.find((b) => b.id === bemId);
    const valorVenda = Math.floor((bem?.preco ?? 0) * 0.7);
    p.bens.splice(idx, 1);
    atualizarConfortoAtual();
    modificarAtributo("dinheiro", valorVenda);

    return {
        ok: true,
        log: {
            texto: `Você vendeu ${bem?.nome ?? bemId} por R$ ${valorVenda.toLocaleString("pt-BR")}.`,
            tipo: "neutro"
        }
    };
}

export function investir(tipo, valor) {
    const p = game.personagem;
    const quantia = Math.floor(Number(valor));
    if (!INVESTIMENTOS_CONFIG[tipo]) return { ok: false, motivo: "Tipo de investimento inválido." };
    if (!Number.isFinite(quantia) || quantia <= 0) return { ok: false, motivo: "Informe um valor válido." };
    if (p.dinheiro < quantia) return { ok: false, motivo: "Saldo insuficiente para investir." };

    modificarAtributo("dinheiro", -quantia);
    p.investimentos[tipo] = (p.investimentos[tipo] ?? 0) + quantia;

    return {
        ok: true,
        log: {
            texto: `Você aplicou R$ ${quantia.toLocaleString("pt-BR")} em ${INVESTIMENTOS_CONFIG[tipo].nome}.`,
            tipo: "positivo"
        }
    };
}

export function resgatarInvestimento(tipo, valor) {
    const p = game.personagem;
    const saldoAplicado = p.investimentos[tipo] ?? 0;
    const quantia = valor === "tudo" ? saldoAplicado : Math.floor(Number(valor));

    if (!INVESTIMENTOS_CONFIG[tipo]) return { ok: false, motivo: "Tipo de investimento inválido." };
    if (!Number.isFinite(quantia) || quantia <= 0 || quantia > saldoAplicado) {
        return { ok: false, motivo: "Valor indisponível para resgate." };
    }

    p.investimentos[tipo] -= quantia;
    modificarAtributo("dinheiro", quantia);

    return {
        ok: true,
        log: {
            texto: `Você resgatou R$ ${quantia.toLocaleString("pt-BR")} de ${INVESTIMENTOS_CONFIG[tipo].nome}.`,
            tipo: "neutro"
        }
    };
}

export function processarEconomiaAnual() {
    const p = game.personagem;
    const logs = [];

    // Efeitos anuais dos bens
    for (const id of p.bens) {
        const bem = BENS_DISPONIVEIS.find((b) => b.id === id);
        if (bem?.efeitoAnual) {
            for (const [attr, delta] of Object.entries(bem.efeitoAnual)) {
                modificarAtributo(attr, delta);
            }
        }
    }

    // Rendimentos de investimentos
    for (const [tipo, config] of Object.entries(INVESTIMENTOS_CONFIG)) {
        const saldo = p.investimentos[tipo] ?? 0;
        if (saldo > 0) {
            const taxa = rand(config.taxaMin, config.taxaMax);
            const rendimento = Math.round(saldo * (taxa / 100));
            p.investimentos[tipo] = Math.max(0, saldo + rendimento);
            const sinal = rendimento >= 0 ? "+" : "";
            logs.push({
                texto: `${config.nome} rendeu ${taxa}% (${sinal}R$ ${rendimento.toLocaleString("pt-BR")}).`,
                tipo: rendimento >= 0 ? "positivo" : "negativo"
            });
        }
    }

    // Custo de vida anual (a partir dos 18 anos)
    const custoDeVida = calcularCustoDeVidaAnual();
    if (custoDeVida > 0) {
        modificarAtributo("dinheiro", -custoDeVida);
        if (p.dinheiro < 0) {
            modificarAtributo("estresse", 10);
            modificarAtributo("felicidade", -6);
            logs.push({
                texto: `Custo de vida anual (-R$ ${custoDeVida.toLocaleString("pt-BR")}). Você entrou no vermelho!`,
                tipo: "negativo"
            });
        } else {
            logs.push({
                texto: `Custo de vida anual pago: -R$ ${custoDeVida.toLocaleString("pt-BR")}.`,
                tipo: "neutro"
            });
        }
    }

    return logs;
}
