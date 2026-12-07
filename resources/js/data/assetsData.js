export const BENS_DISPONIVEIS = [
    {
        id: "bicicleta",
        nome: "Bicicleta",
        categoria: "transporte",
        preco: 1200,
        custoAnual: 100,
        efeitoAnual: { estresse: -2, saude: 1 },
        descricao: "Transporte econômico que ajuda na saúde e alivia o estresse."
    },
    {
        id: "carro_popular",
        nome: "Carro Popular",
        categoria: "transporte",
        preco: 35000,
        custoAnual: 2800,
        efeitoAnual: { felicidade: 3, estresse: -2 },
        descricao: "Mais conforto no dia a dia, com custo anual de manutenção."
    },
    {
        id: "carro_luxo",
        nome: "Carro de Luxo",
        categoria: "transporte",
        preco: 180000,
        custoAnual: 9500,
        efeitoAnual: { felicidade: 6, fama: 3 },
        descricao: "Status elevado e grande satisfação pessoal."
    },
    {
        id: "apartamento",
        nome: "Apartamento Próprio",
        categoria: "moradia",
        preco: 220000,
        custoAnual: 3600,
        eliminaAluguel: true,
        efeitoAnual: { felicidade: 5, estresse: -4 },
        descricao: "Elimina o aluguel anual e traz estabilidade."
    },
    {
        id: "casa_alto_padrao",
        nome: "Casa de Alto Padrão",
        categoria: "moradia",
        preco: 650000,
        custoAnual: 10000,
        eliminaAluguel: true,
        efeitoAnual: { felicidade: 10, estresse: -6, fama: 5 },
        descricao: "Conforto máximo, sem aluguel e grande prestígio."
    }
];

export const INVESTIMENTOS_CONFIG = {
    rendaFixa: {
        id: "rendaFixa",
        nome: "Renda Fixa",
        descricao: "Retorno estável entre 7% e 11% ao ano (baixo risco).",
        taxaMin: 7,
        taxaMax: 11
    },
    acoes: {
        id: "acoes",
        nome: "Ações",
        descricao: "Retorno variável entre -15% e +28% ao ano (alto risco).",
        taxaMin: -15,
        taxaMax: 28
    }
};
