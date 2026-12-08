/* =========================================================
   Aura Perfumada — interações do site
   Os produtos vêm de catalogo.js (window.CATALOGO).
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const real = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const normal = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const ml = (s) => (s ? s.replace(/ml$/i, " ml") : "");

  const FRASCO_SVG = `<svg viewBox="0 0 64 96" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
    <rect x="24" y="4" width="16" height="12" rx="1"/><path d="M27 16v8M37 16v8"/>
    <path d="M14 30c0-4 4-6 8-6h20c4 0 8 2 8 6v52c0 5-4 9-9 9H23c-5 0-9-4-9-9z"/></svg>`;

  const MENSAGENS = {
    geral: "Olá, Clarissa! Vim pelo site da Aura Perfumada e queria tirar uma dúvida.",
    consulta: "Olá, Clarissa! Vim pelo site da Aura Perfumada. Você consegue este perfume: "
  };

  // Destaques da fileira "Mais procurados" (pelo nome do perfume)
  const DESTAQUES = [
    "Yara Tradicional", "Fakhar Black", "Asad Tradicional", "Haya Tradicional", "Sabah Al Ward",
    "Salvo EDP", "Eclaire Tradicional", "Fakhar Gold", "Vulcan Feu", "Her Confession", "Asad Elixir", "Yara Candy"
  ];
  // Foto que representa cada marca no bloco "Compre por marca"
  const FOTO_MARCA = {
    "Lattafa": "img/lattafa-yara-tradicional.jpg",
    "Armaf": "img/armaf-maleka.jpg",
    "French Avenue": "img/french-avenue-vulcan-feu.jpg",
    "Al Wataniah": "img/al-wataniah-sabah-al-ward.jpg",
    "Maison Alhambra": "img/maison-alhambra-salvo-edp.jpg"
  };

  /* ---------- Estado ---------- */
  let WHATSAPP = "5513976052211";
  let LINHAS = [];
  let PRODUTOS = [];
  let mostrando = 0;
  const POR_PAGINA = () => (window.innerWidth < 600 ? 12 : 20);
  const filtro = { generos: new Set(), tamanhos: new Set(), marcas: new Set(), precos: new Set(), ordem: "padrao", termo: "" };

  // Opções de cada grupo de filtro: [valor, rótulo, teste]
  const tamanhoDe = (p) => (p.tipo === "decant" ? "15 ml" : p.ml ? ml(p.ml) : "A confirmar");
  const FAIXAS = [
    ["ate100", "Até R$ 100", (p) => p.preco <= 100],
    ["280a399", "R$ 280 a R$ 399", (p) => p.preco >= 280 && p.preco < 400],
    ["400a499", "R$ 400 a R$ 499", (p) => p.preco >= 400 && p.preco < 500],
    ["500mais", "R$ 500 ou mais", (p) => p.preco >= 500]
  ];
  const ROTULO_GENERO = { Feminino: "Feminino", Masculino: "Masculino", Unissex: "Unissex" };
  let pedido = carregarPedido();

  const linkWhats = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const acharProduto = (id) => PRODUTOS.find((p) => p.id === id);

  /* ---------- Cartão de produto ---------- */
  function criarProduto(p) {
    const el = document.createElement("article");
    el.className = "produto";
    const decant = p.tipo === "decant";
    const info = decant ? p.genero : [ml(p.ml), p.genero].filter(Boolean).join(", ");
    el.innerHTML = `
      <div class="produto-foto">
        <div class="placeholder">${FRASCO_SVG}</div>
        <img src="${p.img}" alt="${p.nome}" loading="lazy" width="256" height="256">
        ${decant ? `<span class="selo">15 ml</span>` : ""}
      </div>
      <div class="produto-corpo">
        <p class="produto-marca">${decant ? "Decant 15 ml" : p.marca}</p>
        <h3 class="produto-nome">${p.nome}</h3>
        <p class="produto-info">${info}</p>
        ${p.notas ? `<p class="produto-notas">Notas: ${p.notas}</p>` : ""}
        <p class="produto-preco">${real(p.preco)}</p>
        <button class="btn-add" data-add="${p.id}"></button>
      </div>`;
    const img = el.querySelector("img");
    img.addEventListener("error", () => img.remove());
    return el;
  }

  function preencher(alvo, lista) {
    const box = typeof alvo === "string" ? $(alvo) : alvo;
    box.innerHTML = "";
    lista.forEach((p) => box.appendChild(criarProduto(p)));
  }

  /* ---------- Blocos da página inicial ---------- */
  function montarMarcas() {
    const marcas = [...new Set(LINHAS.map((l) => l.marca))];
    $("#marcas").innerHTML = marcas.map((m) => {
      const n = PRODUTOS.filter((p) => p.tipo === "frasco" && p.marca === m).length;
      return `<a href="#catalogo" class="marca-item" data-filtro-marca="${m}">
        <img src="${FOTO_MARCA[m] || "logo.png"}" alt="" loading="lazy">
        <span>${m}</span><small>${n} perfumes</small></a>`;
    }).join("");
  }

  function montarFileiras() {
    const destaques = DESTAQUES.map((n) => PRODUTOS.find((p) => p.tipo === "frasco" && p.nome === n)).filter(Boolean);
    preencher("#fileiraDestaques", destaques);
    preencher("#fileiraDecantsF", PRODUTOS.filter((p) => p.tipo === "decant" && p.genero === "Feminino"));
    preencher("#fileiraDecantsM", PRODUTOS.filter((p) => p.tipo === "decant" && p.genero === "Masculino"));
  }

  /* ---------- Catálogo com filtros ---------- */
  // Um produto passa num grupo se o grupo está vazio ou se bate com alguma opção marcada
  const passa = {
    generos: (p) => !filtro.generos.size || filtro.generos.has(p.genero),
    tamanhos: (p) => !filtro.tamanhos.size || filtro.tamanhos.has(tamanhoDe(p)),
    marcas: (p) => !filtro.marcas.size || (p.tipo === "frasco" && filtro.marcas.has(p.marca)),
    precos: (p) => !filtro.precos.size || FAIXAS.some(([v, , teste]) => filtro.precos.has(v) && teste(p)),
    termo: (p) => {
      const t = normal(filtro.termo.trim());
      return !t || normal(`${p.nome} ${p.linha} ${p.marca} ${p.notas}`).includes(t);
    }
  };
  const filtrar = (ignorar) => PRODUTOS.filter((p) =>
    Object.keys(passa).every((grupo) => grupo === ignorar || passa[grupo](p)));

  function opcoesDe(grupo) {
    if (grupo === "generos") return ["Feminino", "Masculino", "Unissex"].map((g) => [g, ROTULO_GENERO[g], (p) => p.genero === g]);
    if (grupo === "tamanhos") {
      const ordem = ["15 ml", "75 ml", "100 ml", "105 ml", "A confirmar"];
      return ordem.filter((t) => PRODUTOS.some((p) => tamanhoDe(p) === t))
        .map((t) => [t, t === "15 ml" ? "15 ml (decant)" : t === "A confirmar" ? "Tamanho a confirmar" : t, (p) => tamanhoDe(p) === t]);
    }
    if (grupo === "marcas") return [...new Set(LINHAS.map((l) => l.marca))].map((m) => [m, m, (p) => p.tipo === "frasco" && p.marca === m]);
    return FAIXAS;
  }

  function montarFiltros() {
    $$(".checks").forEach((box) => {
      const grupo = box.dataset.grupo;
      const base = filtrar(grupo); // contagem considerando os outros filtros
      box.innerHTML = opcoesDe(grupo).map(([valor, rotulo, teste]) => {
        const n = base.filter(teste).length;
        const marcado = filtro[grupo].has(valor);
        return `<label class="check${!n && !marcado ? " desligado" : ""}">
          <input type="checkbox" data-grupo="${grupo}" value="${valor}" ${marcado ? "checked" : ""}>
          <span>${rotulo} <span class="qtd-op">(${n})</span></span></label>`;
      }).join("");
    });
    $("#filtroOrdem").value = filtro.ordem;

    // etiquetas dos filtros ativos, para tirar com um clique
    const tags = [];
    ["generos", "tamanhos", "marcas", "precos"].forEach((grupo) => {
      opcoesDe(grupo).forEach(([valor, rotulo]) => {
        if (filtro[grupo].has(valor)) tags.push(`<button class="tag-filtro" data-tira-grupo="${grupo}" data-tira-valor="${valor}">${rotulo} <span aria-hidden="true">×</span></button>`);
      });
    });
    if (filtro.termo.trim()) tags.push(`<button class="tag-filtro" data-tira-grupo="termo">Busca: ${filtro.termo.trim()} <span aria-hidden="true">×</span></button>`);
    if (tags.length) tags.push(`<button class="btn-limpar-filtros" data-limpar="1">Limpar tudo</button>`);
    $("#filtrosAtivos").innerHTML = tags.join("");
  }

  function renderCatalogo() {
    let lista = filtrar();
    if (filtro.ordem === "menor") lista = [...lista].sort((a, b) => a.preco - b.preco);
    if (filtro.ordem === "maior") lista = [...lista].sort((a, b) => b.preco - a.preco);
    if (filtro.ordem === "nome") lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

    window.__listaCatalogo = lista;
    mostrando = Math.min(lista.length, POR_PAGINA());
    preencher("#grade", lista.slice(0, mostrando));
    atualizarVerMais();
    $("#listaTitulo").textContent = tituloLista();
    $("#trilhaAtual").textContent = tituloLista();
    $("#resultado").textContent = `${lista.length} ${lista.length === 1 ? "produto" : "produtos"}`;
    $("#vazio").hidden = lista.length > 0;
    $("#verResultados").textContent = `Ver ${lista.length} ${lista.length === 1 ? "produto" : "produtos"}`;
    montarFiltros();
    marcarNoPedido();
  }

  function atualizarVerMais() {
    const lista = window.__listaCatalogo || [];
    const resta = lista.length - mostrando;
    const btn = $("#verMais");
    btn.hidden = resta <= 0;
    btn.textContent = `Ver mais produtos (${resta})`;
    $("#contagemPagina").textContent = lista.length ? `Mostrando ${mostrando} de ${lista.length}` : "";
  }

  function verMais() {
    const lista = window.__listaCatalogo || [];
    const novos = lista.slice(mostrando, mostrando + POR_PAGINA());
    novos.forEach((p) => $("#grade").appendChild(criarProduto(p)));
    mostrando += novos.length;
    atualizarVerMais();
    marcarNoPedido();
  }

  function limparFiltros() {
    ["generos", "tamanhos", "marcas", "precos"].forEach((g) => filtro[g].clear());
    filtro.termo = "";
    $("#buscaTopo").value = "";
  }

  function irParaCatalogo() { window.scrollTo({ top: 0, behavior: "smooth" }); }

  // Título da página de listagem conforme o que foi escolhido
  function tituloLista() {
    const so = (set) => (set.size === 1 ? [...set][0] : null);
    const g = so(filtro.generos), m = so(filtro.marcas), tam = so(filtro.tamanhos);
    if (filtro.termo.trim()) return `Busca: ${filtro.termo.trim()}`;
    if (tam === "15 ml") return g ? `Decants ${g === "Feminino" ? "femininos" : "masculinos"} de 15 ml` : "Decants de 15 ml";
    if (m) return m;
    if (g) return g === "Unissex" ? "Unissex" : `Árabes ${g === "Feminino" ? "femininos" : "masculinos"}`;
    return "Todos os perfumes";
  }

  function marcarMenu(link) {
    $$(".categorias a").forEach((a) => a.classList.remove("ativa"));
    if (link && link.closest(".categorias")) link.classList.add("ativa");
  }

  function abrirLista(link, empilhar = true) {
    document.body.classList.add("modo-lista");
    marcarMenu(link);
    renderCatalogo();
    window.scrollTo(0, 0);
    if (empilhar) history.pushState({ lista: true }, "", "#perfumes");
  }

  function irInicio(empilhar = true) {
    document.body.classList.remove("modo-lista");
    marcarMenu(null);
    limparFiltros();
    renderCatalogo();
    window.scrollTo(0, 0);
    if (empilhar) history.pushState({}, "", location.pathname + location.search);
  }

  // botão "voltar" do navegador e do celular
  window.addEventListener("popstate", (e) => {
    if (e.state && e.state.lista) abrirLista(null, false);
    else irInicio(false);
  });

  function abrirFiltros(abrir) {
    document.body.classList.toggle("filtros-abertos", abrir);
  }

  /* ---------- Banner rotativo ---------- */
  function iniciarBanner() {
    const trilho = $("#bannerTrilho");
    const slides = trilho.children.length;
    let atual = 0;
    let timer;
    $("#bannerPontos").innerHTML = Array.from({ length: slides },
      (_, i) => `<button aria-label="Destaque ${i + 1}" data-slide="${i}"></button>`).join("");

    const ir = (i) => {
      atual = (i + slides) % slides;
      trilho.style.transform = `translateX(-${atual * 100}%)`;
      $$("#bannerPontos button").forEach((b, j) => b.setAttribute("aria-current", String(j === atual)));
      reiniciar();
    };
    const reiniciar = () => {
      clearInterval(timer);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => ir(atual + 1), 6000);
    };
    $("#bannerAnterior").addEventListener("click", () => ir(atual - 1));
    $("#bannerProximo").addEventListener("click", () => ir(atual + 1));
    $("#bannerPontos").addEventListener("click", (e) => { if (e.target.dataset.slide) ir(+e.target.dataset.slide); });

    // arrastar no celular
    let x0 = null;
    trilho.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    trilho.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) ir(atual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    ir(0);
  }

  /* ---------- Pedido ---------- */
  function carregarPedido() {
    try { return JSON.parse(localStorage.getItem("aura-pedido")) || {}; }
    catch { return {}; }
  }
  function salvarPedido() {
    try { localStorage.setItem("aura-pedido", JSON.stringify(pedido)); } catch { /* sem armazenamento */ }
  }

  function adicionar(id) {
    pedido[id] = (pedido[id] || 0) + 1;
    salvarPedido();
    atualizarPedido();
    avisar(`${acharProduto(id).nome} adicionado ao pedido`);
  }

  function alterarQtd(id, delta) {
    pedido[id] = (pedido[id] || 0) + delta;
    if (pedido[id] <= 0) delete pedido[id];
    salvarPedido();
    atualizarPedido();
  }

  function marcarNoPedido() {
    $$("[data-add]").forEach((b) => {
      const qtd = pedido[b.dataset.add];
      b.classList.toggle("no-pedido", !!qtd);
      b.innerHTML = qtd ? `No pedido (${qtd})` : `Adicionar<span class="longo"> ao pedido</span>`;
    });
  }

  function atualizarPedido() {
    const ids = Object.keys(pedido).filter(acharProduto);
    const lista = $("#sacolaItens");
    let qtdTotal = 0;
    let valor = 0;

    if (!ids.length) {
      lista.innerHTML = `<li class="sacola-vazia">Seu pedido está vazio. Use "Adicionar ao pedido" nos perfumes que quiser e envie a lista pelo WhatsApp.</li>`;
    } else {
      lista.innerHTML = ids.map((id) => {
        const p = acharProduto(id);
        qtdTotal += pedido[id];
        valor += p.preco * pedido[id];
        const det = p.tipo === "decant" ? "Decant de 15 ml" : [p.marca, ml(p.ml)].filter(Boolean).join(", ");
        return `<li>
          <img class="si-foto" src="${p.img}" alt="" onerror="this.style.visibility='hidden'">
          <div><p class="si-nome">${p.nome}</p><p class="si-det">${det}, ${real(p.preco)}</p></div>
          <div class="qtd">
            <button data-menos="${id}" aria-label="Tirar um ${p.nome}">−</button>
            <span>${pedido[id]}</span>
            <button data-mais="${id}" aria-label="Pôr mais um ${p.nome}">+</button>
          </div></li>`;
      }).join("");
    }
    const c = $("#contador");
    c.textContent = qtdTotal;
    c.dataset.vazio = qtdTotal === 0;
    $("#sacolaTotal").textContent = real(valor);
    $("#enviarPedido").disabled = !ids.length;
    $("#enviarPedido").style.opacity = ids.length ? "" : ".45";
    marcarNoPedido();
  }

  function enviarPedido() {
    const ids = Object.keys(pedido).filter(acharProduto);
    if (!ids.length) return;
    let total = 0;
    const linhas = ids.map((id) => {
      const p = acharProduto(id);
      total += p.preco * pedido[id];
      const tipo = p.tipo === "decant" ? "decant 15 ml" : [p.marca, ml(p.ml)].filter(Boolean).join(" ");
      return `- ${pedido[id]}x ${p.nome} (${tipo}): ${real(p.preco)}`;
    });
    const msg = `Olá, Clarissa! Vim pelo site da Aura Perfumada e quero fazer este pedido:\n\n${linhas.join("\n")}\n\nTotal estimado: ${real(total)}\n\nPode confirmar a disponibilidade?`;
    window.open(linkWhats(msg), "_blank", "noopener");
  }

  function abrirPedido(abrir) {
    document.body.classList.toggle("sacola-aberta", abrir);
    $("#sacola").setAttribute("aria-hidden", String(!abrir));
    if (abrir) $("#fecharSacola").focus();
  }

  /* ---------- Aviso rápido ---------- */
  let timerAviso;
  function avisar(txt) {
    const t = $("#toast");
    t.textContent = txt;
    t.classList.add("mostrar");
    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => t.classList.remove("mostrar"), 2200);
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.dataset.add) adicionar(t.dataset.add);
    if (t.dataset.mais) alterarQtd(t.dataset.mais, 1);
    if (t.dataset.menos) alterarQtd(t.dataset.menos, -1);

    // links de categoria, marca e "ver todos" abrem a página de listagem
    if (t.dataset.filtroGenero || t.dataset.filtroMarca || t.dataset.filtroTamanho || t.dataset.listaTudo) {
      e.preventDefault();
      limparFiltros();
      if (t.dataset.filtroGenero) filtro.generos.add(t.dataset.filtroGenero);
      if (t.dataset.filtroMarca) filtro.marcas.add(t.dataset.filtroMarca);
      if (t.dataset.filtroTamanho) filtro.tamanhos.add(t.dataset.filtroTamanho);
      abrirLista(t);
    }
    if (t.dataset.inicio) { e.preventDefault(); irInicio(); }
    if (t.dataset.tiraGrupo) {
      if (t.dataset.tiraGrupo === "termo") { filtro.termo = ""; $("#buscaTopo").value = ""; }
      else filtro[t.dataset.tiraGrupo].delete(t.dataset.tiraValor);
      renderCatalogo();
    }
    if (t.dataset.limpar || t.id === "limparFiltrosPainel") { limparFiltros(); renderCatalogo(); }
    if (t.id === "abrirFiltros") abrirFiltros(true);
    if (t.id === "verMais") verMais();
    if (t.id === "fecharFiltros" || t.id === "verResultados") { abrirFiltros(false); if (t.id === "verResultados") irParaCatalogo(); }

    // setas das fileiras
    if (t.dataset.dir) {
      const fileira = document.getElementById(t.parentElement.dataset.alvo);
      fileira.scrollBy({ left: fileira.clientWidth * 0.8 * +t.dataset.dir });
    }
  });

  // caixinhas de filtro
  document.addEventListener("change", (e) => {
    const c = e.target;
    if (c.matches(".checks input")) {
      const grupo = filtro[c.dataset.grupo];
      c.checked ? grupo.add(c.value) : grupo.delete(c.value);
      renderCatalogo();
    }
  });
  $("#filtroOrdem").addEventListener("change", (e) => { filtro.ordem = e.target.value; renderCatalogo(); });

  $("#formBusca").addEventListener("submit", (e) => {
    e.preventDefault();
    filtro.termo = $("#buscaTopo").value;
    abrirLista(null, !document.body.classList.contains("modo-lista"));
  });
  $("#buscaTopo").addEventListener("input", (e) => {
    // busca enquanto digita, sem pular a página a cada letra
    filtro.termo = e.target.value;
    if (filtro.termo.trim() && !document.body.classList.contains("modo-lista")) abrirLista(null);
    else renderCatalogo();
  });

  $("#abrirSacola").addEventListener("click", () => abrirPedido(true));
  $("#fecharSacola").addEventListener("click", () => abrirPedido(false));
  $("#sacolaFundo").addEventListener("click", () => { abrirPedido(false); abrirFiltros(false); });
  $("#enviarPedido").addEventListener("click", enviarPedido);
  $("#limparSacola").addEventListener("click", () => { pedido = {}; salvarPedido(); atualizarPedido(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { abrirPedido(false); abrirFiltros(false); } });

  /* ---------- Início ---------- */
  async function iniciar() {
    $("#ano").textContent = new Date().getFullYear();

    if (window.CATALOGO) {
      LINHAS = window.CATALOGO.linhas;
      PRODUTOS = window.CATALOGO.produtos;
    }

    // Com o servidor ligado (npm start), usa WhatsApp e Instagram do .env
    if (location.protocol.startsWith("http")) {
      try {
        const config = await fetch("/api/config").then((r) => r.json());
        WHATSAPP = config.whatsapp || WHATSAPP;
        if (config.whatsappExibicao) $$(".whats-num").forEach((el) => { el.textContent = config.whatsappExibicao; });
        if (config.instagram) {
          const insta = $("#linkInsta");
          insta.href = `https://instagram.com/${config.instagram}`;
          insta.textContent = `Instagram @${config.instagram}`;
          insta.hidden = false;
        }
      } catch { /* sem servidor: usa o número padrão */ }
    }

    $$("[data-whats]").forEach((a) => { a.href = linkWhats(MENSAGENS[a.dataset.whats] || MENSAGENS.geral); });

    iniciarBanner();
    if (!PRODUTOS.length) {
      $("#grade").innerHTML = `<p class="vazio">O catálogo não carregou. Confira se o arquivo catalogo.js está na pasta public.</p>`;
    } else {
      montarMarcas();
      montarFileiras();
      renderCatalogo();
      if (location.hash === "#perfumes") { document.body.classList.add("modo-lista"); history.replaceState({ lista: true }, "", "#perfumes"); }
    }
    atualizarPedido();
  }

  iniciar();
})();
