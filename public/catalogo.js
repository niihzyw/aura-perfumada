/**
 * Aura Perfumada — catálogo de produtos
 * Para mudar preços, nomes ou incluir perfumes, edite só este arquivo.
 * Funciona tanto abrindo o index.html direto quanto pelo servidor (npm start).
 *
 * Formato de cada item: [nome, preço, notas (opcional)]
 * Fotos: salve em public/img/ com o nome gerado (veja public/img/LEIA-ME.txt).
 */

(function (raiz) {
'use strict';

// Perfumes em frasco (linhas completas)
const LINHAS = [
  { marca: 'Lattafa', linha: 'Fakhar', ml: '100ml', itens: [
    ['Fakhar Black', 390], ['Fakhar Gold', 390], ['Fakhar Rose', 390], ['Fakhar Platin', 390],
  ] },
  { marca: 'Lattafa', linha: 'Yara', ml: '100ml', itens: [
    ['Yara Tradicional', 370], ['Yara Elixir', 370], ['Yara Moi', 370], ['Yara Tous', 370], ['Yara Candy', 370],
  ] },
  { marca: 'Lattafa', linha: 'Badee Al Oud', ml: '100ml', itens: [
    ['For Glory', 420], ['Noble Blush', 420], ['Honor And Glory', 420], ['Amethyst', 420], ['Sublime', 420],
  ] },
  { marca: 'Lattafa', linha: 'Asad', ml: '100ml', itens: [
    ['Asad Tradicional', 370], ['Asad Bourbon', 370], ['Asad Elixir', 370], ['Asad Zanzibar', 370],
  ] },
  { marca: 'Lattafa', linha: 'Eclaire', ml: '100ml', itens: [
    ['Eclaire Tradicional', 420], ['Eclaire Banoffi', 420], ['Eclaire Pistache', 420],
  ] },
  { marca: 'Lattafa', linha: 'Confession', ml: '100ml', itens: [
    ['Her Confession', 430], ['His Confession', 430],
  ] },
  { marca: 'Lattafa', linha: 'Haya', ml: '100ml', itens: [
    ['Haya Tradicional', 450], ['Haya Jouri', 450], ['Haya Sakeena', 450], ['Haya Emaan', 450],
  ] },
  { marca: 'Lattafa', linha: 'Give Me Gourmand', ml: '75ml', itens: [
    ['Choco Overdose', 420, 'Cacau, Baunilha, Caramelo, Benjoim e Fudge de Chocolate'],
    ['Whipped Pleasure', 420, 'Caramelo Salgado, Pipoca, Jasmim, Leite, Benjoim e Almíscar'],
    ['Mallow Madness', 420, 'Morango, Framboesa, Marshmallow, Baunilha, Chantilly, Almíscar e Frésia'],
    ['Cookie Crave', 420, 'Cacau, Manteiga, Biscoito, Leite, Açúcar, Sândalo, Baunilha e Chantilly'],
    ['Vanilla Freak', 420, 'Cupcake, Açúcar, Baunilha, Glacê, Amêndoa, Canela, Almíscar e Manteiga'],
    ['Berry on Top', 420, 'Baunilha, Morango, Flores Brancas, Açúcar, Almíscar, Geleia de Morango e Chantilly'],
  ] },
  { marca: 'Lattafa', linha: 'Al Noble', ml: '100ml', itens: [
    ['Al Noble Ameer', 400], ['Al Noble Wazeer', 400], ['Al Noble Safeer', 400],
  ] },
  { marca: 'Lattafa', linha: 'Exclusivos', ml: '100ml', itens: [
    ['Victoria', 450], ['Atheeri', 500], ['Tharwah Gold', 700], ['Afeef', 760],
  ] },
  { marca: 'Armaf', linha: 'Armaf', ml: '105ml', itens: [
    ['Woman', 400], ['Maleka', 400], ['Imperiale', 430], ['Milestone', 430],
    ['Intense Men', 400], ['Iconic', 400], ['Sillage', 430], ['Yum Yum', 430], ['Bon Bon', 430],
  ] },
  { marca: 'French Avenue', linha: 'Vulcan', ml: '', itens: [
    ['Vulcan Feu', 420], ['Vulcan Baie', 350], ['Vulcan Sable', 350], ['Vulcan Black', 420],
  ] },
  { marca: 'Al Wataniah', linha: 'Al Wataniah', ml: '', itens: [
    ['Durrat Al Aroos', 340], ['Shagaf Al Ward', 370], ['Watani', 360],
    ['Attar Al Wesal', 380], ['Attar Al Wesal Gold', 400], ['Ameerati', 320],
  ] },
  { marca: 'Al Wataniah', linha: 'Sabah', ml: '', itens: [
    ['Sabah Al Ward', 370], ['Sabah Al Ward Sugar', 370], ['Sabah Al Ward Garden', 390],
    ['Sabah Al Ward Delilah', 390], ['Sabah Al Ward Valentine', 390],
  ] },
  { marca: 'Maison Alhambra', linha: 'Maison Alhambra', ml: '', itens: [
    ['Salvo EDP', 370], ['Salvo Intense', 370], ['Salvo Elixir', 400],
    ['Intrude', 370], ['Summer Forever', 280], ['Delilah', 390],
  ] },
];

// Decants de 15ml
const DECANTS = {
  Femininos: [
    ['Yara', 59.9], ['Yara Candy', 59.9], ['Yara Moi', 59.9], ['Yara Elixir', 59.9], ['Yara Tous', 59.9],
    ['Afeef', 59.9], ['Sabah Al Ward', 59.9], ['Sabah Valentine', 59.9], ['Sabah Sugar', 59.9],
    ['Fakhar Rose', 59.9], ['Atheeri', 69.9], ['Al Arab Privé Rose', 59.9], ['Club de Nuit Woman', 59.9],
    ['Club de Nuit Maleka', 59.9], ['Durrat Al Aroos', 59.9], ['Royal Amber', 59.9], ['Royal Rouge', 59.9],
    ['Tharwah', 59.9], ['Dalilah', 59.9], ['Eclaire', 59.9], ['La Bomba', 59.9], ['Good Girl', 59.9],
  ],
  Masculinos: [
    ['Asad', 59.9], ['Asad Elixir', 59.9], ['Asad Bourbon', 59.9], ['Fakhar Black', 59.9],
    ['Safeer', 59.9], ['Salvo', 59.9], ['Club de Nuit Man', 59.9], ['Vulcan Feu', 79.9],
  ],
};

// Gênero de cada perfume em frasco (o que não estiver aqui conta como Unissex)
const FEMININOS = [
  'Fakhar Rose', 'Yara Tradicional', 'Yara Elixir', 'Yara Moi', 'Yara Tous', 'Yara Candy', 'Noble Blush',
  'Eclaire Tradicional', 'Eclaire Banoffi', 'Eclaire Pistache', 'Her Confession',
  'Haya Tradicional', 'Haya Jouri', 'Haya Sakeena', 'Haya Emaan',
  'Choco Overdose', 'Whipped Pleasure', 'Mallow Madness', 'Cookie Crave', 'Vanilla Freak', 'Berry on Top',
  'Victoria', 'Woman', 'Maleka', 'Milestone', 'Yum Yum', 'Bon Bon',
  'Durrat Al Aroos', 'Ameerati', 'Sabah Al Ward', 'Sabah Al Ward Sugar', 'Sabah Al Ward Garden',
  'Sabah Al Ward Delilah', 'Sabah Al Ward Valentine', 'Intrude', 'Summer Forever', 'Delilah',
];
const MASCULINOS = [
  'Fakhar Black', 'Fakhar Platin', 'Asad Tradicional', 'Asad Bourbon', 'Asad Elixir', 'Asad Zanzibar',
  'His Confession', 'Imperiale', 'Intense Men', 'Iconic', 'Sillage', 'Vulcan Black',
  'Salvo EDP', 'Salvo Intense', 'Salvo Elixir', 'For Glory',
];
const generoDe = (nome) => (FEMININOS.includes(nome) ? 'Feminino' : MASCULINOS.includes(nome) ? 'Masculino' : 'Unissex');

// ---------------------------------------------------------------------------
// Monta a lista única de produtos (não precisa mexer daqui para baixo)
// ---------------------------------------------------------------------------
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function montarCatalogo() {
  const produtos = [];

  LINHAS.forEach((l) => l.itens.forEach(([nome, preco, notas]) => {
    const id = slug(`${l.marca}-${nome}`);
    produtos.push({
      id, nome, preco, notas: notas || '',
      marca: l.marca, linha: l.linha, ml: l.ml, tipo: 'frasco', genero: generoDe(nome),
      img: `img/${id}.jpg`,
    });
  }));

  Object.entries(DECANTS).forEach(([genero, lista]) => lista.forEach(([nome, preco]) => {
    produtos.push({
      id: slug(`decant-${nome}`), nome, preco, notas: '',
      marca: 'Decants 15ml', linha: genero, ml: '15ml', tipo: 'decant',
      genero: genero === 'Femininos' ? 'Feminino' : 'Masculino',
      img: `img/decants/${slug(nome)}.jpg`,
    });
  }));

  const linhas = LINHAS.map(({ marca, linha, ml }) => ({ marca, linha, ml }));
  return { linhas, produtos };
}

const CATALOGO = montarCatalogo();

// No servidor (Node) exporta; no navegador fica disponível como window.CATALOGO
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CATALOGO, montarCatalogo, slug };
} else {
  raiz.CATALOGO = CATALOGO;
}
})(typeof window !== 'undefined' ? window : globalThis);
