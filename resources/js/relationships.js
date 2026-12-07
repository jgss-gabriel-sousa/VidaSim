import { game } from "./data/gameData.js";
import { extrairSobrenome, gerarNomeAleatorio, gerarNomeComSobrenome } from "./data/namesData.js";
import {
    ACOES_RELACIONAMENTO,
    gerarFamiliaInicial,
    gerarIdNpc,
    PAPEIS_RELACIONAMENTO
} from "./data/relationshipsData.js";
import { clamp, definirAtributo, modificarAtributo, rand, setFlag } from "./funcs.js";
import { consumirEnergia, sincronizarModificadoresNecessidades, temEnergia } from "./needs.js";

export { gerarFamiliaInicial };

export const CUSTOS_ENERGIA_SOCIAL = {
    conhecerAmigo: 15,
    conhecerParceiro: 20,
    casar: 25,
    terFilho: 30
};

export function obterParceiroAtual() {
    return (game.personagem.relacionamentos ?? []).find(
        (r) => r.vivo && (r.papel === "parceiro" || r.papel === "conjuge")
    ) ?? null;
}

export function sincronizarRelacionamentoPais() {
    const paisVivos = (game.personagem.relacionamentos ?? []).filter(
        (r) => r.vivo && (r.papel === "mae" || r.papel === "pai")
    );
    if (paisVivos.length === 0) return;

    const media = Math.round(
        paisVivos.reduce((acc, item) => acc + item.afinidade, 0) / paisVivos.length
    );
    definirAtributo("relacionamentoPais", media);
}

export function conhecerAmigo() {
    const p = game.personagem;
    if (p.idade < 5) return { ok: false, motivo: "Disponível a partir dos 5 anos." };
    if (!temEnergia(CUSTOS_ENERGIA_SOCIAL.conhecerAmigo)) {
        return { ok: false, motivo: "Energia insuficiente." };
    }

    consumirEnergia(CUSTOS_ENERGIA_SOCIAL.conhecerAmigo);
    const generos = ["masculino", "feminino", "neutro"];
    const genero = generos[rand(0, generos.length - 1)];
    const novoAmigo = {
        id: gerarIdNpc(),
        nome: gerarNomeAleatorio(genero),
        papel: "amigo",
        idade: Math.max(4, p.idade + rand(-2, 2)),
        afinidade: rand(45, 70),
        vivo: true
    };

    p.relacionamentos.push(novoAmigo);
    modificarAtributo("felicidade", 5);
    modificarAtributo("carisma", 1);
    modificarAtributo("social", 16);
    modificarAtributo("diversao", 6);
    const extraLogs = sincronizarModificadoresNecessidades();

    return {
        ok: true,
        log: {
            texto: `Você fez uma nova amizade com ${novoAmigo.nome}!`,
            tipo: "positivo"
        },
        extraLogs
    };
}

export function conhecerParceiro() {
    const p = game.personagem;
    if (p.idade < 15) return { ok: false, motivo: "Disponível a partir dos 15 anos." };
    if (obterParceiroAtual()) return { ok: false, motivo: "Você já está em um relacionamento amoroso." };
    if (!temEnergia(CUSTOS_ENERGIA_SOCIAL.conhecerParceiro)) {
        return { ok: false, motivo: "Energia insuficiente." };
    }

    consumirEnergia(CUSTOS_ENERGIA_SOCIAL.conhecerParceiro);
    const chance = Math.min(90, 35 + Math.floor((p.carisma + p.aparencia) / 3));

    if (rand(1, 100) <= chance) {
        const generos = ["masculino", "feminino", "neutro"];
        const genero = generos[rand(0, generos.length - 1)];
        const parceiro = {
            id: gerarIdNpc(),
            nome: gerarNomeAleatorio(genero),
            papel: "parceiro",
            idade: Math.max(15, p.idade + rand(-3, 3)),
            afinidade: rand(55, 80),
            vivo: true
        };
        p.relacionamentos.push(parceiro);
        modificarAtributo("felicidade", 12);
        modificarAtributo("social", 18);
        modificarAtributo("diversao", 10);
        const extraLogs = sincronizarModificadoresNecessidades();
        return {
            ok: true,
            log: {
                texto: `Você começou a namorar ${parceiro.nome}!`,
                tipo: "marco"
            },
            extraLogs
        };
    }

    modificarAtributo("felicidade", -3);
    modificarAtributo("social", 6);
    return {
        ok: true,
        log: {
            texto: "Você tentou conhecer alguém especial, mas ainda não encontrou a pessoa certa.",
            tipo: "neutro"
        }
    };
}

export function casarComParceiro() {
    const p = game.personagem;
    const parceiro = obterParceiroAtual();
    if (!parceiro || parceiro.papel !== "parceiro") {
        return { ok: false, motivo: "Você precisa estar namorando para casar." };
    }
    if (p.idade < 18) return { ok: false, motivo: "Casamento disponível a partir dos 18 anos." };
    if (parceiro.afinidade < 75) return { ok: false, motivo: "Requer afinidade >= 75 com seu parceiro." };
    if (!temEnergia(CUSTOS_ENERGIA_SOCIAL.casar)) {
        return { ok: false, motivo: "Energia insuficiente." };
    }

    consumirEnergia(CUSTOS_ENERGIA_SOCIAL.casar);
    parceiro.papel = "conjuge";
    parceiro.afinidade = clamp(parceiro.afinidade + 12, 0, 100);
    setFlag("casado", true);
    modificarAtributo("felicidade", 18);
    modificarAtributo("social", 25);
    modificarAtributo("diversao", 15);
    const extraLogs = sincronizarModificadoresNecessidades();

    return {
        ok: true,
        log: {
            texto: `Você se casou com ${parceiro.nome}! Um grande marco na sua vida.`,
            tipo: "marco"
        },
        extraLogs
    };
}

export function terFilho() {
    const p = game.personagem;
    const parceiro = obterParceiroAtual();
    if (!parceiro) return { ok: false, motivo: "Requer estar em um relacionamento amoroso." };
    if (p.idade < 18 || p.idade > 55) return { ok: false, motivo: "Disponível entre 18 e 55 anos." };
    if (!temEnergia(CUSTOS_ENERGIA_SOCIAL.terFilho)) {
        return { ok: false, motivo: "Energia insuficiente." };
    }

    consumirEnergia(CUSTOS_ENERGIA_SOCIAL.terFilho);
    const sobrenome = extrairSobrenome(p.nome);
    const genero = rand(0, 1) === 0 ? "masculino" : "feminino";
    const filho = {
        id: gerarIdNpc(),
        nome: gerarNomeComSobrenome(genero, sobrenome),
        papel: "filho",
        idade: 0,
        afinidade: 90,
        vivo: true
    };

    p.relacionamentos.push(filho);
    setFlag("temFilhos", true);
    modificarAtributo("felicidade", 18);
    modificarAtributo("social", 20);
    modificarAtributo("estresse", 8);
    const extraLogs = sincronizarModificadoresNecessidades();

    return {
        ok: true,
        log: {
            texto: `Nasceu seu filho(a), ${filho.nome}!`,
            tipo: "marco"
        },
        extraLogs
    };
}

export function interagirRelacionamento(npcId, acaoId) {
    const p = game.personagem;
    const npc = p.relacionamentos.find((r) => r.id === npcId && r.vivo);
    if (!npc) return { ok: false, motivo: "Relacionamento não encontrado." };

    const acao = ACOES_RELACIONAMENTO.find((a) => a.id === acaoId);
    if (!acao) return { ok: false, motivo: "Ação inválida." };

    const custoEnergia = acao.custoEnergia ?? 10;
    if (!temEnergia(custoEnergia)) {
        return { ok: false, motivo: `Energia insuficiente (requer ${custoEnergia}%).` };
    }

    const custo = p.idade < 18 && acao.custo > 0 ? 0 : acao.custo;
    if (custo > 0 && p.dinheiro < custo) {
        return { ok: false, motivo: `Saldo insuficiente (R$ ${custo}).` };
    }

    if (custo > 0) modificarAtributo("dinheiro", -custo);
    consumirEnergia(custoEnergia);

    const deltaAfinidade = rand(acao.afinidadeMin, acao.afinidadeMax);
    npc.afinidade = clamp(npc.afinidade + deltaAfinidade, 0, 100);
    modificarAtributo("felicidade", acao.felicidade);
    modificarAtributo("estresse", acao.estresse);
    if (acao.carisma) modificarAtributo("carisma", acao.carisma);
    if (acao.social) modificarAtributo("social", acao.social);
    if (acao.diversao) modificarAtributo("diversao", acao.diversao);

    sincronizarRelacionamentoPais();
    const extraLogs = sincronizarModificadoresNecessidades();

    const papelLabel = PAPEIS_RELACIONAMENTO[npc.papel] ?? npc.papel;

    // Se discutir e afinidade zerar com amigo/parceiro, encerra o vínculo
    if (acao.id === "discutir" && npc.afinidade <= 5 && (npc.papel === "amigo" || npc.papel === "parceiro" || npc.papel === "conjuge")) {
        const eraCasado = npc.papel === "conjuge";
        p.relacionamentos = p.relacionamentos.filter((r) => r.id !== npc.id);
        if (eraCasado) setFlag("casado", false);
        return {
            ok: true,
            log: {
                texto: `Após uma briga séria, seu vínculo com ${npc.nome} (${papelLabel}) chegou ao fim.`,
                tipo: "negativo"
            }
        };
    }

    const texto = acao.id === "discutir"
        ? `Você discutiu com ${npc.nome} (${papelLabel}). Afinidade: ${npc.afinidade}%.`
        : `Você escolheu "${acao.nome}" com ${npc.nome} (${papelLabel}). Afinidade: ${npc.afinidade}%.`;

    return {
        ok: true,
        log: {
            texto,
            tipo: acao.id === "discutir" ? "negativo" : "positivo"
        },
        extraLogs
    };
}

export function processarRelacionamentosAnual() {
    const p = game.personagem;
    const logs = [];

    for (const npc of p.relacionamentos) {
        if (!npc.vivo) continue;

        npc.idade++;
        npc.afinidade = clamp(npc.afinidade - rand(1, 3), 0, 100);

        if (npc.idade >= 78) {
            const chanceMorte = Math.min(75, (npc.idade - 77) * 5);
            if (rand(1, 100) <= chanceMorte) {
                npc.vivo = false;
                if (npc.papel === "conjuge") setFlag("casado", false);
                modificarAtributo("felicidade", -18);
                modificarAtributo("estresse", 10);
                const papelLabel = PAPEIS_RELACIONAMENTO[npc.papel] ?? npc.papel;
                logs.push({
                    texto: `Triste notícia: ${npc.nome} (${papelLabel}) faleceu aos ${npc.idade} anos.`,
                    tipo: "negativo"
                });
            }
        }
    }

    sincronizarRelacionamentoPais();
    return logs;
}
