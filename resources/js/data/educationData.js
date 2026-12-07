export const NIVEIS_EDUCACAO = [
    "Sem formação formal",
    "Ensino Médio",
    "Ensino Técnico",
    "Ensino Superior"
];

export const CURSOS_SUPERIORES = [
    {
        id: "tecnico",
        nome: "Curso Técnico",
        nivelConcluido: 2,
        duracao: 2,
        custoAnual: 800,
        requisitos: { inteligencia: 35 }
    },
    {
        id: "tecnologia",
        nome: "Tecnologia da Informação",
        nivelConcluido: 3,
        duracao: 4,
        custoAnual: 1800,
        requisitos: { inteligencia: 50 }
    },
    {
        id: "administracao",
        nome: "Administração e Negócios",
        nivelConcluido: 3,
        duracao: 4,
        custoAnual: 1600,
        requisitos: { carisma: 40 }
    },
    {
        id: "artes",
        nome: "Artes e Design",
        nivelConcluido: 3,
        duracao: 3,
        custoAnual: 1200,
        requisitos: {}
    },
    {
        id: "direito",
        nome: "Direito",
        nivelConcluido: 3,
        duracao: 5,
        custoAnual: 2200,
        requisitos: { inteligencia: 55, carisma: 45 }
    },
    {
        id: "medicina",
        nome: "Medicina",
        nivelConcluido: 3,
        duracao: 6,
        custoAnual: 3500,
        requisitos: { inteligencia: 70 }
    }
];
