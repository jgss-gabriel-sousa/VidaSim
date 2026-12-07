import { game } from "./data/gameData.js";
import { NIVEIS_EDUCACAO } from "./data/educationData.js";
import { modificarAtributo, rand } from "./funcs.js";

export const FASES_DA_VIDA = [
    { id: "infancia", nome: "Infância", min: 0, max: 11 },
    { id: "adolescencia", nome: "Adolescência", min: 12, max: 17 },
    { id: "jovem_adulto", nome: "Jovem Adulto", min: 18, max: 29 },
    { id: "adulto", nome: "Adulto", min: 30, max: 59 },
    { id: "idoso", nome: "Idoso", min: 60, max: Infinity }
];

export function obterFaseDaVida(idade) {
    return FASES_DA_VIDA.find((f) => idade >= f.min && idade <= f.max) ?? FASES_DA_VIDA[0];
}

export function obterTextoEducacao(nivel) {
    return NIVEIS_EDUCACAO[nivel] ?? NIVEIS_EDUCACAO[0];
}

export function aplicarEnvelhecimentoAnual(idadeAnterior, idadeAtual) {
    const logs = [];
    const faseAnterior = obterFaseDaVida(idadeAnterior);
    const faseAtual = obterFaseDaVida(idadeAtual);

    if (faseAnterior.id !== faseAtual.id) {
        logs.push({
            texto: `Você entrou em uma nova fase da vida: ${faseAtual.nome}.`,
            tipo: "marco"
        });
    }

    if (faseAtual.id === "infancia") {
        modificarAtributo("forca", rand(1, 3));
        modificarAtributo("agilidade", rand(1, 3));
        modificarAtributo("inteligencia", rand(0, 2));
    } else if (faseAtual.id === "adolescencia") {
        modificarAtributo("forca", rand(1, 3));
        modificarAtributo("agilidade", rand(0, 2));
        modificarAtributo("inteligencia", rand(1, 2));
        modificarAtributo("estresse", rand(0, 4));
    } else if (faseAtual.id === "jovem_adulto") {
        modificarAtributo("sabedoria", rand(0, 2));
        modificarAtributo("estresse", rand(1, 4));
    } else if (faseAtual.id === "adulto") {
        modificarAtributo("sabedoria", rand(0, 2));
        modificarAtributo("estresse", rand(0, 3));
        if (idadeAtual >= 45 && rand(0, 2) === 0) {
            modificarAtributo("saude", -rand(1, 2));
        }
    } else if (faseAtual.id === "idoso") {
        const desgasteBase = idadeAtual >= 80 ? rand(3, 6) : rand(1, 4);
        const protecaoVitalidade = game.personagem.vitalidade >= 70 ? 1 : 0;
        modificarAtributo("saude", -Math.max(1, desgasteBase - protecaoVitalidade));
        modificarAtributo("agilidade", -rand(1, 3));
        modificarAtributo("sabedoria", rand(0, 2));
    }

    // Impacto de estresse elevado na saúde e felicidade
    if (game.personagem.estresse >= 75) {
        const danoEstresse = game.personagem.estresse >= 90 ? rand(4, 7) : rand(2, 4);
        modificarAtributo("saude", -danoEstresse);
        modificarAtributo("felicidade", -rand(3, 6));
        logs.push({
            texto: "O estresse elevado está afetando sua saúde e bem-estar.",
            tipo: "negativo"
        });
    }

    // Recuperação natural leve de estresse se estiver moderado
    if (game.personagem.estresse > 0 && game.personagem.felicidade >= 70) {
        modificarAtributo("estresse", -rand(1, 3));
    }

    return logs;
}

export function verificarMorte() {
    const { saude, idade } = game.personagem;

    if (saude <= 0) {
        return {
            morreu: true,
            causa: "Sua saúde chegou a um estado crítico."
        };
    }

    if (idade >= 110) {
        return {
            morreu: true,
            causa: "Faleceu serenamente de causas naturais em idade muito avançada."
        };
    }

    if (idade >= 70) {
        const anosApos70 = idade - 69;
        const fatorSaude = saude < 40 ? 10 : saude < 65 ? 4 : 0;
        const chancePercentual = Math.min(85, Math.floor(anosApos70 * 1.8) + fatorSaude);

        if (rand(1, 100) <= chancePercentual) {
            return {
                morreu: true,
                causa: "Faleceu de causas naturais."
            };
        }
    }

    return { morreu: false, causa: null };
}

export function calcularArquetipo(personagem) {
    const patrimonio =
        (personagem.dinheiro ?? 0) +
        (personagem.investimentos?.rendaFixa ?? 0) +
        (personagem.investimentos?.acoes ?? 0);

    if (personagem.idade >= 100) return "Lenda Centenária";
    if (patrimonio >= 1000000) return "Magnata Milionário";
    if (patrimonio >= 150000) return "Próspero";
    if (personagem.educacaoFormal >= 3 && personagem.inteligencia >= 75) return "Mente Brilhante";
    if (personagem.felicidade >= 80 && personagem.idade >= 60) return "Alma Plena";
    if (personagem.fama >= 70) return "Celebridade";
    if (personagem.idade < 30) return "Estrela Breve";
    if (personagem.saude >= 70 && personagem.idade >= 75) return "Espírito Vigoroso";
    return "Cidadão Memorável";
}
