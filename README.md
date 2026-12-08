# Aura Perfumada: site catálogo

Site da **Aura Perfumada by Clarissa**: perfumes árabes, contratipos e decants de 15ml. O cliente navega pelo catálogo, monta uma lista de pedido e envia tudo pelo WhatsApp com um clique.

## Dados usados (do catálogo no Canva)

| Casa | Linhas | Preços |
|---|---|---|
| Lattafa | Fakhar, Yara, Badee Al Oud, Asad, Eclaire, Confession, Haya, Give Me Gourmand, Al Noble, Exclusivos | R$ 370 a R$ 760 |
| Armaf | Woman, Maleka, Imperiale, Milestone, Intense Men, Iconic, Sillage, Yum Yum, Bon Bon | R$ 400 a R$ 430 |
| French Avenue | Vulcan (Feu, Baie, Sable, Black) | R$ 350 a R$ 420 |
| Al Wataniah | Al Wataniah e Sabah | R$ 320 a R$ 400 |
| Maison Alhambra | Salvo, Intrude, Summer Forever, Delilah | R$ 280 a R$ 400 |
| Decants 15ml | 22 femininos e 8 masculinos | R$ 59,90 a R$ 79,90 |

WhatsApp dos pedidos: **(13) 97605-2211**.

## Estrutura

```
aura-perfumada/
├── server.js          # backend: publica o site e entrega o catálogo pela API
├── package.json
├── .env.example       # modelo das variáveis de ambiente
└── public/
    ├── index.html     # estrutura do site
    ├── style.css      # visual e responsividade
    ├── script.js      # catálogo, filtros, busca, lista de pedido, WhatsApp
    ├── catalogo.js    # perfumes, linhas e preços (edite aqui)
    ├── logo.png
    └── img/           # fotos dos perfumes (veja img/LEIA-ME.txt)
        └── decants/   # fotos dos decants de 15ml
```

O `server.js` publica apenas a pasta `public/`. O `.env` e o código do servidor nunca ficam acessíveis pelo navegador.

## Como instalar e executar

Requisito: **Node.js 18 ou superior** (https://nodejs.org).

```bash
cd aura-perfumada
npm install
cp .env.example .env        # no Windows: copy .env.example .env
```

Se quiser, edite o `.env` (número do WhatsApp, Instagram). Depois inicie o servidor:

```bash
npm start
```

- Site: http://localhost:3000

> Para só ver o site, também dá para dar dois cliques em `public/index.html` (com a pasta extraída, não de dentro do .zip). Sem o servidor, o site usa o WhatsApp padrão e ignora o `.env`.

## Como mudar preços e produtos

Tudo fica em **`public/catalogo.js`**. Cada perfume é uma linha no formato `['Nome', preço]`, ou `['Nome', preço, 'notas']` para mostrar as notas olfativas:

```js
{ marca: 'Lattafa', linha: 'Yara', ml: '100ml', itens: [
  ['Yara Tradicional', 370], ['Yara Elixir', 370], ...
] },
```

- Mudar um preço: troque o número.
- Novo perfume numa linha: acrescente `['Nome', preço]` na lista `itens`.
- Nova linha ou marca: copie um bloco `{ marca: ..., linha: ..., ml: ..., itens: [...] }`.
- Decants: listas `Femininos` e `Masculinos` em `DECANTS`.

Salve e atualize a página. Se estiver usando o servidor, reinicie (com `npm run dev` ele reinicia sozinho).

## Fotos

Exporte as fotos do Canva e salve em `public/img/` com os nomes listados em `public/img/LEIA-ME.txt` (por exemplo `lattafa-fakhar-black.jpg`). As fotos dos decants vão em `public/img/decants/`. Enquanto uma foto não existir, o site mostra um frasco dourado desenhado no lugar.

## Funcionalidades

- **Catálogo:** linhas agrupadas por casa, filtro por marca e busca por nome, linha ou nota.
- **Decants 15ml:** abas Femininos e Masculinos.
- **Lista de pedido:** o cliente adiciona perfumes, ajusta quantidades e vê o total estimado. A lista fica salva no navegador.
- **Pedido pelo WhatsApp:** o botão abre o WhatsApp com a mensagem pronta (itens, quantidades e total).
- **Como pedir:** os 4 passos do catálogo (escolha, não encontrou, disponibilidade, entrega/retirada).
- **Responsivo:** menu e grade adaptados para celular.

## API

| Rota | O que retorna |
|---|---|
| `GET /api/config` | nome da loja, WhatsApp e Instagram (do `.env`) |
| `GET /api/catalogo` | linhas e produtos (do `public/catalogo.js`) |

## Colocar no ar

### Render como Static Site (recomendado, grátis e sem "dormir")

- New → Static Site, escolha este repositório
- Build Command: deixe vazio
- Publish Directory: `public`

Toda alteração enviada ao GitHub é publicada sozinha em um ou dois minutos.

### Como Web Service (Node)

O projeto roda em qualquer hospedagem Node.js, como Render, Railway, Fly.io ou uma VPS. Configure as variáveis do `.env` no painel da hospedagem e use `NODE_ENV=production`. Para manter o processo ativo numa VPS, use `pm2 start server.js --name aura`.
