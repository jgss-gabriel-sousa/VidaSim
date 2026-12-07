import { hasFlag } from "../funcs.js";
import { BENS_DISPONIVEIS } from "./assetsData.js";

function calcularPatrimonio(personagem) {
    return (
        (personagem.dinheiro ?? 0) +
        (personagem.investimentos?.rendaFixa ?? 0) +
        (personagem.investimentos?.acoes ?? 0)
    );
}

export const ACHIEVEMENTS_DATA = [
    {
        id: "ensino_medio",
        nome: "Primeiro Grande Passo",
        icone: "🎓",
        descricao: "Conclua o Ensino Médio.",
        condicao: (p) => p.educacaoFormal >= 1 || hasFlag("concluiuEnsinoMedio")
    },
    {
        id: "formado",
        nome: "Formado",
        icone: "📜",
        descricao: "Conclua um curso técnico ou graduação superior.",
        condicao: (p) => p.educacaoFormal >= 2 || (p.cursosConcluidos?.length ?? 0) > 0
    },
    {
        id: "primeiro_emprego",
        nome: "Carteira Assinada",
        icone: "💼",
        descricao: "Conquiste seu primeiro emprego formal.",
        condicao: (p) => Boolean(p.carreira)
    },
    {
        id: "diretor",
        nome: "Topo da Carreira",
        icone: "👑",
        descricao: "Alcance o cargo de Diretor em qualquer carreira.",
        condicao: (p) => p.carreira?.nivelIndex >= 3
    },
    {
        id: "casa_propria",
        nome: "Casa Própria",
        icone: "🏠",
        descricao: "Compre um apartamento ou casa de alto padrão.",
        condicao: (p) =>
            (p.bens ?? []).some((id) => BENS_DISPONIVEIS.find((b) => b.id === id)?.eliminaAluguel)
    },
    {
        id: "investidor",
        nome: "Investidor Estratégico",
        icone: "📈",
        descricao: "Acumule R$ 50.000 ou mais em investimentos.",
        condicao: (p) =>
            ((p.investimentos?.rendaFixa ?? 0) + (p.investimentos?.acoes ?? 0)) >= 50000
    },
    {
        id: "milionario",
        nome: "Milionário",
        icone: "💰",
        descricao: "Alcance um patrimônio total de R$ 1.000.000.",
        condicao: (p) => calcularPatrimonio(p) >= 1000000
    },
    {
        id: "casado",
        nome: "Felizes para Sempre",
        icone: "💍",
        descricao: "Case-se com seu parceiro(a).",
        condicao: () => hasFlag("casado")
    },
    {
        id: "familia_grande",
        nome: "Família Grande",
        icone: "👨‍👩‍👧‍👦",
        descricao: "Tenha 3 ou mais filhos.",
        condicao: (p) => (p.relacionamentos ?? []).filter((r) => r.papel === "filho").length >= 3
    },
    {
        id: "vida_zen",
        nome: "Vida Zen",
        icone: "🧘",
        descricao: "Chegue aos 40+ anos com felicidade >= 85 e estresse <= 20.",
        condicao: (p) => p.idade >= 40 && p.felicidade >= 85 && p.estresse <= 20
    },
    {
        id: "celebridade",
        nome: "Celebridade",
        icone: "🌟",
        descricao: "Alcance 70 ou mais de Fama.",
        condicao: (p) => p.fama >= 70
    },
    {
        id: "centenario",
        nome: "Centenário",
        icone: "🎂",
        descricao: "Chegue aos 100 anos de idade.",
        condicao: (p) => p.idade >= 100
    }
];
