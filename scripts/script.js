/* ============================
   WhatsApp Link Builder
============================ */
function waLink(phoneE164, message){
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phoneE164}?text=${encoded}`;
}

function bindWhatsApp(){
  const phone = document.documentElement.dataset.waPhone || "5521974206822";

  document.querySelectorAll("[data-wa]").forEach(el => {
    const msg = el.getAttribute("data-wa") 
      || "Olá! Vim pelo site da Nomeio Digital e quero um orçamento.";

    el.setAttribute("href", waLink(phone, msg));
    el.setAttribute("target","_blank");
    el.setAttribute("rel","noopener");
  });
}


/* ============================
   Menu Mobile Toggle
============================ */
function setupMenu(){
  const btn = document.querySelector(".nav__toggle");
  const list = document.querySelector(".nav__list");

  if(!btn || !list) return;

  btn.addEventListener("click", () => {
    const open = list.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
}


/* ============================
   Dropdown Mobile (Sazonais)
============================ */
function setupDropdownMobile(){
  const isMobile = window.matchMedia("(max-width: 720px)");
  const trigger = document.querySelector(".nav__link--hasdrop");
  const dropdown = document.querySelector(".nav__dropdown");

  if(!trigger || !dropdown) return;

  function reset(){
    dropdown.classList.remove("is-open");
    trigger.setAttribute("aria-expanded","false");
  }

  // Desktop usa apenas hover via CSS
  if(!isMobile.matches){
    reset();
    return;
  }

  trigger.addEventListener("click", (e) => {
    // no mobile não navega direto, abre submenu
    e.preventDefault();

    const open = dropdown.classList.toggle("is-open");
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
  });

  // Se sair do mobile (resize), fecha dropdown
  isMobile.addEventListener?.("change", (ev) => {
    if(!ev.matches){
      reset();
    }
  });
}


/* ============================
   Ano automático no rodapé
============================ */
function setYear(){
  const y = document.querySelector("#year");
  if (y){
    y.textContent = new Date().getFullYear();
  }
}
function setupCatalogSearch(){
  const q = document.querySelector("#q");
  const cards = Array.from(document.querySelectorAll(".catalog-card"));

  if(!q || !cards.length) return;

  function apply(){
    const term = (q.value || "").trim().toLowerCase();

    cards.forEach(card => {
      const title = (card.dataset.title || "").toLowerCase();
      const tags  = (card.dataset.tags || "").toLowerCase();

      const ok = !term || title.includes(term) || tags.includes(term);
      card.style.display = ok ? "" : "none";
    });
  }

  q.addEventListener("input", apply);
}


/* ============================
   INIT
============================ */
document.addEventListener("DOMContentLoaded", () => {
  bindWhatsApp();
  setupMenu();
  setupDropdownMobile();
  setYear();
  setupCatalogSearch();
});


// ===== Portfólio: filtros + busca + lightbox =====
function setupPortfolio() {
  const grid = document.getElementById("pfGrid");
  if (!grid) return;

  const filters = Array.from(document.querySelectorAll(".pf-filter"));
  const search = document.getElementById("pfSearch");
  const items = Array.from(grid.querySelectorAll(".pf-item"));

  const lb = document.getElementById("pfLightbox");
  const lbImg = document.getElementById("pfLbImg");
  const lbTitle = document.getElementById("pfLbTitle");
  const lbCat = document.getElementById("pfLbCat");
  const lbWhats = document.getElementById("pfLbWhats");
  const btnPrev = lb.querySelector(".pf-lb__prev");
  const btnNext = lb.querySelector(".pf-lb__next");

  let activeFilter = "all";
  let visibleItems = [];
  let currentIndex = 0;

  function catLabel(cat) {
    const map = {
      personalizados: "Personalizados",
      empresas: "Empresas",
      escolar: "Escolar",
      sazonais: "Sazonais",
      all: "Todos"
    };
    return map[cat] || cat;
  }

  function normalize(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  }

  function applyFilterAndSearch() {
    const q = normalize(search?.value || "");

    items.forEach((it) => {
      const cat = it.dataset.cat || "";
      const title = normalize(it.dataset.title || "");
      const tags = normalize(it.dataset.tags || "");
      const inFilter = (activeFilter === "all") || (cat === activeFilter);
      const inSearch = !q || title.includes(q) || tags.includes(q);

      it.classList.toggle("is-hidden", !(inFilter && inSearch));
    });

    visibleItems = items.filter(it => !it.classList.contains("is-hidden"));
  }

  function setActiveFilter(value) {
    activeFilter = value;
    filters.forEach(b => b.classList.toggle("is-active", b.dataset.filter === value));
    applyFilterAndSearch();
  }

  function openLightboxByItem(itemEl) {
    visibleItems = items.filter(it => !it.classList.contains("is-hidden"));
    currentIndex = Math.max(0, visibleItems.indexOf(itemEl));
    renderLightbox();
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";
  }

  function closeLightbox() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
  }

  function renderLightbox() {
    if (!visibleItems.length) return;
    const el = visibleItems[currentIndex];
    const img = el.querySelector("img");
    const title = el.dataset.title || (img?.alt || "Trabalho");
    const cat = el.dataset.cat || "";

    if (img) {
      lbImg.src = img.src;
      lbImg.alt = img.alt || title;
    }
    lbTitle.textContent = title;
    lbCat.textContent = catLabel(cat);

    // Atualiza mensagem do WhatsApp do modal
    lbWhats.setAttribute(
      "data-wa",
      `Olá! Vim pelo Portfólio (Trabalhos Reais) e quero orçamento deste modelo: ${title} (${catLabel(cat)}). Quantidade: __ | Prazo: __`
    );
  }

  function next() {
    if (!visibleItems.length) return;
    currentIndex = (currentIndex + 1) % visibleItems.length;
    renderLightbox();
  }

  function prev() {
    if (!visibleItems.length) return;
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    renderLightbox();
  }

  // Eventos filtro
  filters.forEach((btn) => {
    btn.addEventListener("click", () => setActiveFilter(btn.dataset.filter));
  });

  // Busca
  if (search) {
    search.addEventListener("input", () => applyFilterAndSearch());
  }

  // Clique nos itens
  items.forEach((it) => {
    const btn = it.querySelector(".pf-card");
    if (!btn) return;
    btn.addEventListener("click", () => openLightboxByItem(it));
  });

  // Controles do lightbox
  btnNext.addEventListener("click", next);
  btnPrev.addEventListener("click", prev);

  lb.addEventListener("click", (e) => {
    const t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-close") === "1") closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // Inicial
  setActiveFilter("all");
}

// Se seu script já tem DOMContentLoaded, só encaixe essa chamada lá.
// Se não tiver, pode usar este trecho:
document.addEventListener("DOMContentLoaded", () => {
  setupPortfolio();
});

// ===== Slider Home (3 banners) =====
function setupHomeSlider() {
  const slider = document.getElementById("homeSlider");
  if (!slider) return;

  const interval = Number(slider.getAttribute("data-interval") || 5000);
  const slides = Array.from(slider.querySelectorAll(".slide"));
  const dots = Array.from(slider.querySelectorAll(".slider__dot"));
  const prevBtn = slider.querySelector(".slider__nav--prev");
  const nextBtn = slider.querySelector(".slider__nav--next");

  if (!slides.length) return;

  let idx = 0;
  let timer = null;
  let isPaused = false;

  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function render(i) {
    idx = (i + slides.length) % slides.length;

    slides.forEach((s, k) => s.classList.toggle("is-active", k === idx));
    dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
  }

  function next() { render(idx + 1); }
  function prev() { render(idx - 1); }

  function start() {
    if (prefersReduced) return; // respeita acessibilidade
    stop();
    timer = setInterval(() => {
      if (!isPaused) next();
    }, interval);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  // Eventos
  nextBtn && nextBtn.addEventListener("click", () => { next(); start(); });
  prevBtn && prevBtn.addEventListener("click", () => { prev(); start(); });

  dots.forEach((dot, k) => {
    dot.addEventListener("click", () => { render(k); start(); });
  });

  slider.addEventListener("mouseenter", () => { isPaused = true; });
  slider.addEventListener("mouseleave", () => { isPaused = false; });

  document.addEventListener("keydown", (e) => {
    // opcional: só se o slider estiver na tela
    if (e.key === "ArrowRight") { next(); start(); }
    if (e.key === "ArrowLeft") { prev(); start(); }
  });

  // Inicializa
  render(0);
  start();
}

document.addEventListener("DOMContentLoaded", () => {
  setupHomeSlider();
});
