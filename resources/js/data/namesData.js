const NOMES_MASCULINOS = [
    "João", "Lucas", "Gabriel", "Mateus", "Rafael", "Pedro", "Bruno", "Felipe", "Thiago", "Enzo"
];

const NOMES_FEMININOS = [
    "Maria", "Ana", "Júlia", "Beatriz", "Camila", "Mariana", "Larissa", "Fernanda", "Sofia", "Helena"
];

const NOMES_NEUTROS = [
    "Alex", "Ariel", "Sam", "Cris", "Duda", "Gabi", "Rafa", "Dani", "Noah", "Sasha"
];

const SOBRENOMES = [
    "Silva", "Santos", "Oliveira", "Souza", "Pereira", "Costa", "Rodrigues", "Almeida", "Nascimento", "Lima", "Ferreira", "Ribeiro"
];

function sortearItem(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

export function gerarNomeAleatorio(genero = "masculino") {
    let pool = NOMES_MASCULINOS;
    if (genero === "feminino") pool = NOMES_FEMININOS;
    else if (genero === "neutro") pool = NOMES_NEUTROS;

    return `${sortearItem(pool)} ${sortearItem(SOBRENOMES)}`;
}

export function extrairSobrenome(nomeCompleto) {
    const partes = String(nomeCompleto || "").trim().split(/\s+/);
    return partes.length > 1 ? partes[partes.length - 1] : "Silva";
}

export function gerarNomeComSobrenome(genero, sobrenome) {
    const primeiro = gerarNomeAleatorio(genero).split(" ")[0];
    return `${primeiro} ${sobrenome}`;
}
