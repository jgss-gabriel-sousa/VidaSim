export const NIVEIS_CARREIRA = ["Júnior", "Pleno", "Sênior", "Diretor"];

export const careersData = [
    {
        id: "entregador",
        nome: "Entregador / Logística",
        idadeMin: 18,
        educacaoMin: 0,
        cursosAceitos: null,
        requisitos: {},
        estresseAnual: 6,
        salarios: [18000, 24000, 32000, 44000]
    },
    {
        id: "comercio",
        nome: "Atendente / Comércio",
        idadeMin: 18,
        educacaoMin: 1,
        cursosAceitos: null,
        requisitos: { carisma: 35 },
        estresseAnual: 7,
        salarios: [22000, 30000, 42000, 58000]
    },
    {
        id: "tecnico_manutencao",
        nome: "Técnico Especializado",
        idadeMin: 18,
        educacaoMin: 2,
        cursosAceitos: null,
        requisitos: { inteligencia: 45 },
        estresseAnual: 8,
        salarios: [34000, 48000, 65000, 88000]
    },
    {
        id: "designer",
        nome: "Designer / Artista",
        idadeMin: 18,
        educacaoMin: 1,
        cursosAceitos: ["artes"],
        requisitosAlternativos: { carisma: 65 },
        requisitos: {},
        estresseAnual: 7,
        salarios: [32000, 50000, 74000, 110000]
    },
    {
        id: "negocios",
        nome: "Analista de Negócios",
        idadeMin: 18,
        educacaoMin: 3,
        cursosAceitos: ["administracao", "direito", "tecnologia"],
        requisitos: { carisma: 45 },
        estresseAnual: 10,
        salarios: [45000, 72000, 110000, 175000]
    },
    {
        id: "desenvolvedor",
        nome: "Desenvolvedor de Software",
        idadeMin: 18,
        educacaoMin: 2,
        cursosAceitos: ["tecnologia", "tecnico"],
        requisitosAlternativos: { inteligencia: 75 },
        requisitos: { inteligencia: 55 },
        estresseAnual: 10,
        salarios: [52000, 88000, 135000, 210000]
    },
    {
        id: "advogado",
        nome: "Advogado",
        idadeMin: 21,
        educacaoMin: 3,
        cursosAceitos: ["direito"],
        requisitos: { inteligencia: 60, carisma: 55 },
        estresseAnual: 12,
        salarios: [58000, 95000, 148000, 230000]
    },
    {
        id: "medico",
        nome: "Médico",
        idadeMin: 23,
        educacaoMin: 3,
        cursosAceitos: ["medicina"],
        requisitos: { inteligencia: 72 },
        estresseAnual: 14,
        salarios: [90000, 145000, 220000, 320000]
    }
];
