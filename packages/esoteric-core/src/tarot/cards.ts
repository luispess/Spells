// 78 arcanos do Tarô Waite-Smith (1909) — domínio público.
// Identificado sempre como "Waite-Smith (1909)" ou "Smith-Waite". NUNCA "Rider-Waite" (marca registrada).
// Nao importa digitalizacoes modernas recoloridas apos 1971.
export type TarotSuit = "Wands" | "Cups" | "Swords" | "Pentacles";

export interface TarotCard {
  id: string;
  name: string;
  arcana: "Major" | "Minor";
  suit?: TarotSuit;
  number: number;
  element?: "Fire" | "Water" | "Air" | "Earth";
  astrology?: string;
  meaningUpright: string;
  meaningReversed: string;
  imagePath: string; // caminho Waite-Smith 1909 (dominio publico)
  keywords: string[];
}

const baseImage = "waite-smith-1909";

function major(
  number: number,
  name: string,
  astrology: string,
  element: "Fire" | "Water" | "Air" | "Earth",
  upright: string,
  reversed: string,
  keywords: string[]
): TarotCard {
  return {
    id: `major-${number}`,
    name,
    arcana: "Major",
    number,
    element,
    astrology,
    meaningUpright: upright,
    meaningReversed: reversed,
    imagePath: `${baseImage}/majors/${String(number).padStart(2, "0")}-${name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.jpg`,
    keywords,
  };
}

function minor(
  number: number,
  name: string,
  suit: TarotSuit,
  element: "Fire" | "Water" | "Air" | "Earth",
  upright: string,
  reversed: string,
  keywords: string[]
): TarotCard {
  return {
    id: `minor-${suit}-${number}`,
    name: `${name} de ${suit}`,
    arcana: "Minor",
    suit,
    number,
    element,
    meaningUpright: upright,
    meaningReversed: reversed,
    imagePath: `${baseImage}/minors/${suit.toLowerCase()}/${String(number).padStart(2, "0")}.jpg`,
    keywords,
  };
}

export const TAROT_CARDS: TarotCard[] = [
  // --- Arcanos Maiores (22) ---
  major(0, "O Louvo", "Urano", "Air", "Início, inocência, salto de fé, espontaneidade", "Temeridade, imaturidade, falta de direção", ["início", "inocência", "confiança"]),
  major(1, "O Mago", "Mercúrio", "Air", "Manifestação, habilidade, recurso, poder consciente", "Manipulação, engano, potencial desperdiçado", ["manifestação", "vontade", "habilidade"]),
  major(2, "A Sacerdotisa", "Lua", "Water", "Intuição, mistério, subconsciente, conhecimento oculto", "Segredos ocultos, falta de intuição, superficialidade", ["intuição", "mistério", "subconsciente"]),
  major(3, "A Imperatriz", "Vênus", "Earth", "Fertilidade, abundância, nutrição, feminino", "Criação bloqueada, dependência, falta de crescimento", ["abundância", "nutrição", "feminino"]),
  major(4, "O Imperador", "Marte", "Fire", "Autoridade, estrutura, controle, masculino", "Rigidez, autoritarismo, falta de flexibilidade", ["autoridade", "estrutura", "controle"]),
  major(5, "O Papa", "Júpiter", "Earth", "Tradição, crença, orientação espiritual, conformidade", "Dogmatismo, rigidez religiosa, falta de independência", ["tradição", "espiritualidade", "orientação"]),
  major(6, "Os Enamorados", "Vênus", "Air", "Amor, união, escolha, harmonia", "Desarmonia, escolha errada, desequilíbrio afetivo", ["amor", "união", "escolha"]),
  major(7, "O Carro", "Câncer", "Water", "Vontade, vitória, controle, determinação", "Falta de direção, agressão, perda de controle", ["vitória", "vontade", "determinação"]),
  major(8, "A Justiça", "Libra", "Air", "Equidade, verdade, lei, balanço", "Injustiça, desonestidade, falta de responsabilidade", ["justiça", "verdade", "equilíbrio"]),
  major(9, "O Eremita", "Virgem", "Earth", "Introspecção, sabedoria, solidão, orientação interna", "Isolamento, solidão excessiva, recusa de ajuda", ["introspecção", "sabedoria", "solidão"]),
  major(10, "A Roda da Fortuna", "Júpiter", "Fire", "Ciclos, destino, mudança, sorte", "Resistência à mudança, má sorte, estagnação", ["destino", "ciclos", "mudança"]),
  major(11, "A Força", "Leão", "Fire", "Coragem, força interior, compaixão, domínio", "Fraqueza, agressão, falta de confiança", ["coragem", "força interior", "compaixão"]),
  major(12, "O Enforcado", "Netuno", "Water", "Sacrifício, entrega, nova perspectiva, pausa", "Resistência à mudança, martírio, falta de ação", ["entrega", "perspectiva", "sacrifício"]),
  major(13, "A Morte", "Escorpião", "Water", "Transformação, fim, renascimento, mudança profunda", "Resistência ao fim, estagnação, medo da mudança", ["transformação", "fim", "renascimento"]),
  major(14, "A Temperança", "Sagitário", "Fire", "Equilíbrio, moderação, cura, paciência", "Desiquilíbrio, excesso, falta de harmonia", ["equilíbrio", "moderação", "cura"]),
  major(15, "O Diabo", "Capricórnio", "Earth", "Vício, materialismo, escravidão, sombra", "Libertação, superação de vícios, desapego", ["sombra", "materialismo", "escravidão"]),
  major(16, "A Torre", "Marte", "Fire", "Ruptura, revelação, colapso, mudança súbita", "Evitação de mudanças necessárias, ruína evitada", ["ruptura", "revelação", "mudança súbita"]),
  major(17, "A Estrela", "Aquário", "Air", "Esperança, inspiração, cura, fé", "Desesperança, falta de fé, desilusão", ["esperança", "inspiração", "fé"]),
  major(18, "A Lua", "Peixes", "Water", "Ilusão, intuição, subconsciente, sonhos", "Confusão, engano, medo, falta de clareza", ["ilusão", "intuição", "sonhos"]),
  major(19, "O Sol", "Sol", "Fire", "Sucesso, vitalidade, alegria, clareza", "Falta de energia, superficialidade, otimismo cego", ["sucesso", "alegria", "vitalidade"]),
  major(20, "O Julgamento", "Plutão", "Fire", "Renovação, chamado, despertar, perdão", "Autocritica excessiva, falta de perdão, estagnação", ["despertar", "renovação", "perdão"]),
  major(21, "O Mundo", "Saturno", "Earth", "Conclusão, realização, unidade, triunfo", "Falta de conclusão, incerteza, atraso", ["conclusão", "realização", "unidade"]),

  // --- Paus / Varas (Fire) ---
  minor(1, "Ás", "Wands", "Fire", "Inspiração, novo começo, potencial criativo", "Falta de inspiração, atraso, energia bloqueada", ["inspiração", "começo", "potencial"]),
  minor(2, "Dois", "Wands", "Fire", "Planejamento, decisão, futuro, expansão", "Indecisão, medo do futuro, falta de plano", ["planejamento", "decisão", "expansão"]),
  minor(3, "Três", "Wands", "Fire", "Progresso, previsão, comércio, expansão", "Falta de visão, oportunidades perdidas", ["progresso", "previsão", "comércio"]),
  minor(4, "Quatro", "Wands", "Fire", "Celebração, lar, estabilidade, harmonia", "Instabilidade, falta de lar, conflito", ["celebração", "lar", "estabilidade"]),
  minor(5, "Cinco", "Wands", "Fire", "Conflito, competição, desafio, tensão", "Evitação de conflito, falta de direção", ["conflito", "competição", "desafio"]),
  minor(6, "Seis", "Wands", "Fire", "Vitória, reconhecimento, sucesso, liderança", "Falta de reconhecimento, fracasso, orgulho", ["vitória", "reconhecimento", "sucesso"]),
  minor(7, "Sete", "Wands", "Fire", "Defesa, coragem, perseverança, proteção", "Desistência, falta de coragem, sobrecarga", ["defesa", "coragem", "perseverança"]),
  minor(8, "Oito", "Wands", "Fire", "Ação, rapidez, movimento, progresso", "Lentidão, atraso, falta de ação", ["ação", "rapidez", "movimento"]),
  minor(9, "Nove", "Wands", "Fire", "Resiliência, coragem, resistência, preparação", "Exaustão, desistência, falta de limites", ["resiliência", "coragem", "resistência"]),
  minor(10, "Dez", "Wands", "Fire", "Responsabilidade, carga, esforço, conclusão", "Sobrecarga, fardo excessivo, falha em delegar", ["responsabilidade", "carga", "esforço"]),
  minor(11, "Pajem", "Wands", "Fire", "Entusiasmo, mensagem, novidade, aprendizado", "Falta de foco, imaturidade, mensagem não entregue", ["entusiasmo", "mensagem", "aprendizado"]),
  minor(12, "Cavaleiro", "Wands", "Fire", "Ação, paixão, aventura, impulso", "Impulsividade, imprudência, falta de direção", ["ação", "paixão", "aventura"]),
  minor(13, "Rainha", "Wands", "Fire", "Confiança, independência, carisma, liderança", "Arrogância, dominância, falta de empatia", ["confiança", "independência", "carisma"]),
  minor(14, "Rei", "Wands", "Fire", "Visão, liderança, empreendedorismo, autoridade", "Impulsividade, tirania, falta de planejamento", ["visão", "liderança", "empreendedorismo"]),

  // --- Copas (Water) ---
  minor(1, "Ás", "Cups", "Water", "Novo amor, sentimento, intuição, coração", "Bloqueio emocional, falta de sentimento", ["amor", "sentimento", "coração"]),
  minor(2, "Dois", "Cups", "Water", "Parceria, união, atração, equilíbrio", "Desequilíbrio, conflito, separação", ["parceria", "união", "atração"]),
  minor(3, "Três", "Cups", "Water", "Celebração, amizade, comunidade, alegria", "Isolamento, superficialidade, excesso", ["celebração", "amizade", "comunidade"]),
  minor(4, "Quatro", "Cups", "Water", "Apatia, contemplação, tédio, introspecção", "Oportunidade perdida, falta de apreço", ["apatia", "contemplação", "introspecção"]),
  minor(5, "Cinco", "Cups", "Water", "Perda, luto, arrependimento, foco no negativo", "Superação, aceitação, foco no positivo", ["perda", "luto", "arrependimento"]),
  minor(6, "Seis", "Cups", "Water", "Nostalgia, infância, lembranças, inocência", "Apegamento ao passado, imaturidade", ["nostalgia", "infância", "lembranças"]),
  minor(7, "Sete", "Cups", "Water", "Escolhas, ilusão, fantasia, oportunidades", "Foco disperso, ilusão, falta de clareza", ["escolhas", "ilusão", "fantasia"]),
  minor(8, "Oito", "Cups", "Water", "Abandono, busca, partida, desapego", "Medo de partir, falta de direção", ["abandono", "busca", "desapego"]),
  minor(9, "Nove", "Cups", "Water", "Desejo realizado, satisfação, contentamento", "Insatisfação, excesso, vaidade", ["desejo realizado", "satisfação", "contentamento"]),
  minor(10, "Dez", "Cups", "Water", "Realização emocional, família, harmonia", "Conflito familiar, falta de harmonia", ["realização", "família", "harmonia"]),
  minor(11, "Pajem", "Cups", "Water", "Mensagem afetiva, sensibilidade, novo sentimento", "Imaturidade emocional, falta de sensibilidade", ["mensagem", "sensibilidade", "sentimento"]),
  minor(12, "Cavaleiro", "Cups", "Water", "Romance, oferta, idealismo, proposta", "Imaturidade romântica, ilusão", ["romance", "oferta", "idealismo"]),
  minor(13, "Rainha", "Cups", "Water", "Compaixão, nutrição emocional, intuição", "Dependência emocional, instabilidade", ["compaixão", "nutrição", "intuição"]),
  minor(14, "Rei", "Cups", "Water", "Equilíbrio emocional, sabedoria, liderança afetiva", "Frigidez, manipulação emocional", ["equilíbrio emocional", "sabedoria", "liderança afetiva"]),

  // --- Espadas (Air) ---
  minor(1, "Ás", "Swords", "Air", "Clareza, avanço mental, verdade, descoberta", "Confusão, agressão mental, falta de clareza", ["clareza", "verdade", "descoberta"]),
  minor(2, "Dois", "Swords", "Air", "Decisão, equilíbrio, trégua, impasse", "Indecisão, evitação, bloqueio", ["decisão", "equilíbrio", "trégua"]),
  minor(3, "Três", "Swords", "Air", "Sofrimento, perda, tristeza, coração partido", "Curar, perdão, superação", ["sofrimento", "tristeza", "coração partido"]),
  minor(4, "Quatro", "Swords", "Air", "Descanso, recuperação, isolamento, paz", "Estagnação, evitação, isolamento prolongado", ["descanso", "recuperação", "paz"]),
  minor(5, "Cinco", "Swords", "Air", "Conflito, derrota, tensão, ambição", "Reconciliação, perda de conflito", ["conflito", "derrota", "tensão"]),
  minor(6, "Seis", "Swords", "Air", "Transição, mudança, passagem, alívio", "Resistência à mudança, falta de direção", ["transição", "mudança", "passagem"]),
  minor(7, "Sete", "Swords", "Air", "Estratégia, furtividade, planejamento, tática", "Desonestidade, falta de estratégia", ["estratégia", "furtividade", "tática"]),
  minor(8, "Oito", "Swords", "Air", "Restrição, vítima, limitações auto-impostas", "Libertação, superação de restrições", ["restrição", "vítima", "limitações"]),
  minor(9, "Nove", "Swords", "Air", "Ansiedade, pesadelo, medo, preocupação", "Calma, superação do medo", ["ansiedade", "medo", "preocupação"]),
  minor(10, "Dez", "Swords", "Air", "Fim, traição, fundo do poço, conclusão dolorosa", "Renascimento, recuperação, fim do sofrimento", ["fim", "traição", "conclusão"]),
  minor(11, "Pajem", "Swords", "Air", "Mensagem intelectual, curiosidade, nova ideia", "Falta de foco, imaturidade intelectual", ["mensagem", "curiosidade", "ideia"]),
  minor(12, "Cavaleiro", "Swords", "Air", "Ação rápida, assertividade, comunicação", "Impulsividade verbal, agressão", ["ação rápida", "assertividade", "comunicação"]),
  minor(13, "Rainha", "Swords", "Air", "Independência, percepção, clareza, verdade", "Frigidez, crítica excessiva", ["independência", "percepção", "clareza"]),
  minor(14, "Rei", "Swords", "Air", "Autoridade intelectual, verdade, justiça", "Tirania intelectual, frio", ["autoridade intelectual", "verdade", "justiça"]),

  // --- Ouros / Pentacles (Earth) ---
  minor(1, "Ás", "Pentacles", "Earth", "Oportunidade material, prosperidade, novo emprego", "Perda de oportunidade, ganância", ["prosperidade", "oportunidade", "material"]),
  minor(2, "Dois", "Pentacles", "Earth", "Equilíbrio, adaptação, gestão, prioridades", "Desorganização, falta de equilíbrio", ["equilíbrio", "adaptação", "gestão"]),
  minor(3, "Três", "Pentacles", "Earth", "Trabalho em equipe, aprendizado, maestria", "Falta de colaboração, trabalho ruim", ["trabalho em equipe", "aprendizado", "maestria"]),
  minor(4, "Quatro", "Pentacles", "Earth", "Segurança, controle, posse, conservadorismo", "Ganância, falta de generosidade", ["segurança", "controle", "posse"]),
  minor(5, "Cinco", "Pentacles", "Earth", "Dificuldade material, exclusão, privação", "Recuperação, ajuda, superação", ["dificuldade", "exclusão", "privação"]),
  minor(6, "Seis", "Pentacles", "Earth", "Generosidade, caridade, equilíbrio financeiro", "Egoísmo, dívida, desigualdade", ["generosidade", "caridade", "equilíbrio"]),
  minor(7, "Sete", "Pentacles", "Earth", "Avaliação, paciência, investimento a longo prazo", "Falta de paciência, avaliação ruim", ["avaliação", "paciência", "investimento"]),
  minor(8, "Oito", "Pentacles", "Earth", "Dedicação, artesanato, aprimoramento, trabalho", "Falta de dedicação, trabalho medíocre", ["dedicação", "artesanato", "aprimoramento"]),
  minor(9, "Nove", "Pentacles", "Earth", "Autossuficiência, luxo, independência financeira", "Dependência, falta de independência", ["autossuficiência", "luxo", "independência"]),
  minor(10, "Dez", "Pentacles", "Earth", "Riqueza, família, legado, segurança a longo prazo", "Perda financeira, falta de legado", ["riqueza", "família", "legado"]),
  minor(11, "Pajem", "Pentacles", "Earth", "Oportunidade material, estudo, nova habilidade", "Foco desviado, imaturidade", ["oportunidade", "estudo", "habilidade"]),
  minor(12, "Cavaleiro", "Pentacles", "Earth", "Trabalho diligente, rotina, responsabilidade", "Estagnação, falta de ambição", ["diligência", "rotina", "responsabilidade"]),
  minor(13, "Rainha", "Pentacles", "Earth", "Abundância prática, nutrição material, lar", "Materialismo, falta de generosidade", ["abundância", "nutrição", "lar"]),
  minor(14, "Rei", "Pentacles", "Earth", "Sucesso material, segurança, liderança financeira", "Ganância, falta de generosidade", ["sucesso material", "segurança", "liderança financeira"]),
];

export function findCardById(id: string): TarotCard | undefined {
  return TAROT_CARDS.find((c) => c.id === id);
}

export function findCardByName(name: string): TarotCard | undefined {
  return TAROT_CARDS.find((c) => c.name.toLowerCase() === name.toLowerCase());
}
