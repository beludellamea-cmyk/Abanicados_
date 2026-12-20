/* ABANICADOS · Sitio editorial. Fuente única de datos: products.js (CONFIG y PRODUCTOS). */
(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => Array.from(b.querySelectorAll(s));
  const cfg = (typeof CONFIG !== "undefined") ? CONFIG : {};
  const catalogo = (typeof PRODUCTOS !== "undefined" && Array.isArray(PRODUCTOS)) ? PRODUCTOS : [];
  catalogo.forEach((p, i) => { p._id = i; });
  const WA = cfg.whatsapp || "5493704548426";
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (v = "") => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enPesos = n => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
  const precio = p => (p.tipo === "velvet" || p.tipo === "dual") ? cfg.precioPremium : cfg.precioStandard;
  const libres = p => Math.max(0, (Number(p.stock) || 0) - (Number(p.reservado) || 0));
  function disponibilidad(p) {
    if (p.proximo) return { texto: "Próximo ingreso", clase: "soon", agotado: false, orden: 1 };
    if (p.disponible && p.stock == null) return { texto: "Disponible", clase: "ok", agotado: false, orden: 0 };
    const n = libres(p);
    if (n === 0) return { texto: "Agotado", clase: "out", agotado: true, orden: 2 };
    if (n === 1) return { texto: "Última unidad", clase: "last", agotado: false, orden: 0 };
    return { texto: p.reservado ? `${n} disponibles` : "Disponible", clase: "ok", agotado: false, orden: 0 };
  }
  const caracteristica = p => p.tipo === "dual" ? "Doble sublimado" : p.tipo === "velvet" ? "Acabado de terciopelo" : "";
  const material = p => p.tipo === "velvet" ? "Varillas de MDF de 3 mm y acabado de terciopelo" : "Varillas de MDF de 3 mm y tejido 100% poliéster";
  const linkWA = p => {
    const t = p.proximo
      ? `Hola, vi el modelo ${p.nombre} de Abanicados como próximo ingreso. ¿Se puede reservar?`
      : `Hola, quiero consultar por el abanico ${p.nombre} de Abanicados.`;
    return `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  };
  const etiquetaCompra = p => p.proximo ? "Reservar" : "Lo quiero";
  const imgRecorte = (p, cls, sizes, extra = "") => p.recorte
    ? `<img class="${cls}" src="${esc(p.recorte)}-720.webp" srcset="${esc(p.recorte)}-720.webp 720w, ${esc(p.recorte)}.webp 1400w" sizes="${sizes}" alt="Abanico ${esc(p.nombre)}" width="720" height="380" decoding="async" ${extra}>`
    : "";

  /* Número de WhatsApp y datos de portada, siempre desde CONFIG */
  $$(".js-wa").forEach(a => { a.href = a.href.replace(/wa\.me\/\d+/, `wa.me/${WA}`); });
  $$("[data-wa-visible]").forEach(el => { if (cfg.whatsappVisible) el.textContent = cfg.whatsappVisible; });
  const stat = (k, v) => { const el = $(`[data-stat="${k}"]`); if (el) el.textContent = v; };
  stat("modelos", String(catalogo.length));
  if (catalogo.length) stat("desde", enPesos(Math.min(...catalogo.map(precio))));

  /* Encabezado con línea al desplazar */
  const header = $(".site-header");
  const onScrollHeader = () => header && header.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScrollHeader, { passive: true }); onScrollHeader();

  /* ---------- Colecciones ---------- */
  const COLECCIONES = [
    { clave: "Floré",   tono: "flore",   linea: "Estampados botánicos, de flores grandes y color pleno." },
    { clave: "Rave",    tono: "rave",    linea: "Estampados audaces, pensados para la noche." },
    { clave: "Colores", tono: "colores", linea: "Lisos en tonos plenos, para combinar con todo." },
    { clave: "Dual",    tono: "dual",    linea: "Doble sublimado: el diseño está en las dos caras. Línea premium." },
    { clave: "Velvet",  tono: "velvet",  linea: "Acabado de terciopelo. Línea premium." }
  ];
  const chaptersBox = $("#chapters");
  const spreads = [];
  if (chaptersBox) {
    chaptersBox.innerHTML = COLECCIONES.map((c, idx) => {
      const modelos = catalogo.filter(p => p.coleccion === c.clave);
      if (!modelos.length) return "";
      const conRecorte = modelos.filter(p => p.recorte)
        .sort((a, b) => disponibilidad(a).orden - disponibilidad(b).orden).slice(0, 5);
      const desde = Math.min(...modelos.map(precio));
      return `<article class="chapter reveal" data-tono="${c.tono}" aria-labelledby="ch-${c.tono}">
        <div class="wrap chapter-grid">
          <div class="chapter-text">
            <span class="chapter-num">${modelos.length} modelos · desde ${enPesos(desde)}</span>
            <h3 class="chapter-name" id="ch-${c.tono}">${esc(c.clave)}</h3>
            <p class="chapter-line">${esc(c.linea)}</p>
            <ul class="chapter-models">${modelos.map(p => `<li class="${disponibilidad(p).agotado ? "out" : ""}">${esc(p.nombre)}${disponibilidad(p).agotado ? '<span class="sr-only"> (agotado)</span>' : ""}</li>`).join("")}</ul>
            <a href="#catalogo" class="link-arrow" data-ver-coleccion="${esc(c.clave)}">Ver la colección ${esc(c.clave)} <span aria-hidden="true">→</span></a>
          </div>
          <div class="chapter-visual" data-spread>
            <span class="chapter-tag">${esc(c.clave)}</span>
            ${conRecorte.map(p => imgRecorte(p, "spread-fan", "(min-width: 860px) 40vw, 66vw", 'loading="lazy" aria-hidden="true" alt=""').replace(/alt="Abanico [^"]*" /, "")).join("")}
          </div>
        </div>
      </article>`;
    }).join("");
    $$("[data-spread]", chaptersBox).forEach(box => {
      const fans = $$(".spread-fan", box);
      const n = fans.length;
      const total = n > 1 ? Math.min(36, 9 * (n - 1)) : 0;
      const centro = (n - 1) / 2;
      const paso = n >= 5 ? 27 : n === 4 ? 34 : 44;
      fans.forEach((f, i) => {
        f.style.zIndex = String(10 - Math.round(Math.abs(i - centro) * 2));
        f.style.width = n >= 5 ? "42%" : n === 4 ? "48%" : "56%";
      });
      spreads.push({ box, fans,
        angulos: fans.map((_, i) => n > 1 ? -total / 2 + (total * i) / (n - 1) : 0),
        desplaz: fans.map((_, i) => (i - centro) * paso),
        alto: fans.map((_, i) => Math.abs(i - centro) * 7) });
    });
  }
  const ease = t => 1 - Math.pow(1 - t, 3);
  let pendiente = false;
  function abrirAbanicos() {
    pendiente = false;
    const vh = innerHeight;
    spreads.forEach(s => {
      const r = s.box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = reducido ? 1 : ease(Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.55))));
      s.fans.forEach((f, i) => {
        f.style.transform = `translateX(calc(-50% + ${(s.desplaz[i] * p).toFixed(2)}%)) rotate(${(s.angulos[i] * p).toFixed(2)}deg) translateY(${(s.alto[i] * p + (1 - p) * 4).toFixed(2)}%)`;
      });
    });
  }
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(abrirAbanicos); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  abrirAbanicos();

  /* ---------- Catálogo ---------- */
  const grid = $("#grid");
  const countEl = $("#catalog-count");
  const chip = $("#chip-coleccion");
  const estado = { categoria: "todos", coleccion: null };

  function tarjeta(p) {
    const d = disponibilidad(p);
    const tieneCut = Boolean(p.recorte);
    const media = tieneCut
      ? `${imgRecorte(p, "cut", "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw", 'loading="lazy"')}
         <img class="photo" src="${esc(p.imagen)}" alt="" loading="lazy" decoding="async" aria-hidden="true">`
      : `<img class="photo" src="${esc(p.imagen)}" alt="Abanico ${esc(p.nombre)}" loading="lazy" decoding="async">`;
    const tag = p.proximo ? "Próximo ingreso" : (p.tipo === "dual" || p.tipo === "velvet") ? "Premium" : "";
    return `<article class="card${d.agotado ? " is-out" : ""}">
      <button type="button" class="card-open" data-detalle="${p._id}" aria-label="Ver ficha del abanico ${esc(p.nombre)}">
        <div class="card-media${tieneCut ? " has-cut has-alt" : ""}">${media}${tag ? `<span class="card-tag">${tag}</span>` : ""}</div>
        <div class="card-body">
          <p class="card-col">${esc(p.coleccion || "Abanicados")}</p>
          <h3 class="card-name">${esc(p.nombre)}</h3>
          <div class="card-row"><span class="card-price">${enPesos(precio(p))}</span><span class="status ${d.clase}">${d.texto}</span></div>
        </div>
      </button>
      ${d.agotado ? "" : `<a class="card-buy" href="${linkWA(p)}" target="_blank" rel="noopener noreferrer" aria-label="${etiquetaCompra(p)} ${esc(p.nombre)}: consultar por WhatsApp">${etiquetaCompra(p)} <span aria-hidden="true">↗</span></a>`}
    </article>`;
  }

  function render() {
    if (!grid) return;
    if (!catalogo.length) { grid.innerHTML = '<p class="grid-msg">No se pudo cargar el catálogo. Actualizá la página.</p>'; return; }
    const lista = catalogo
      .filter(p => estado.categoria === "todos" || p.categoria === estado.categoria)
      .filter(p => !estado.coleccion || p.coleccion === estado.coleccion)
      .map((p, i) => ({ p, i }))
      .sort((a, b) => disponibilidad(a.p).orden - disponibilidad(b.p).orden || a.i - b.i)
      .map(x => x.p);
    grid.innerHTML = lista.length ? lista.map(tarjeta).join("") : '<p class="grid-msg">No hay modelos con ese filtro.</p>';
    const disp = lista.filter(p => !disponibilidad(p).agotado).length;
    if (countEl) countEl.textContent = `${lista.length} ${lista.length === 1 ? "modelo" : "modelos"} · ${disp} ${disp === 1 ? "disponible" : "disponibles"}`;
    if (chip) {
      chip.hidden = !estado.coleccion;
      chip.textContent = estado.coleccion ? `Colección ${estado.coleccion}` : "";
      chip.setAttribute("aria-label", estado.coleccion ? `Quitar filtro de colección ${estado.coleccion}` : "");
    }
    $$(".filters button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === estado.categoria && !estado.coleccion)));
  }

  $$(".filters button").forEach(btn => btn.addEventListener("click", () => {
    estado.categoria = btn.dataset.filter; estado.coleccion = null; render();
  }));
  if (chip) chip.addEventListener("click", () => { estado.coleccion = null; render(); });
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-ver-coleccion]");
    if (!a) return;
    estado.coleccion = a.dataset.verColeccion; estado.categoria = "todos"; render();
  });

  /* ---------- Ficha ---------- */
  const ficha = $("#ficha");
  const fichaBox = $("#ficha-content");
  function abrirFicha(id) {
    const p = catalogo[id];
    if (!p || !ficha || !fichaBox) return;
    const d = disponibilidad(p);
    const car = caracteristica(p);
    const vistas = [];
    if (p.recorte) vistas.push({ id: "cut", nombre: "Producto" });
    vistas.push({ id: "photo", nombre: "En mano" });
    fichaBox.innerHTML = `
      <div class="ficha-gallery">
        <div class="ficha-view" data-view="${vistas[0].id}">
          ${p.recorte ? imgRecorte(p, "v-cut", "(min-width: 860px) 50vw, 90vw") : ""}
          <img class="v-photo" src="${esc(p.imagen)}" alt="Abanico ${esc(p.nombre)} en mano" ${p.recorte ? "hidden" : ""}>
        </div>
        ${vistas.length > 1 ? `<div class="ficha-thumbs" role="group" aria-label="Elegir foto">${vistas.map((v, i) => `<button type="button" data-vista="${v.id}" aria-pressed="${i === 0}">${v.nombre}</button>`).join("")}</div>` : ""}
      </div>
      <div class="ficha-info">
        <p class="ficha-col">${esc(p.coleccion || "Abanicados")}${(p.tipo === "dual" || p.tipo === "velvet") ? " · Premium" : ""}</p>
        <h2 class="ficha-name" id="ficha-title">${esc(p.nombre)}</h2>
        ${car ? `<p class="ficha-feature">${esc(car)}</p>` : ""}
        <div class="ficha-price"><strong>${enPesos(precio(p))}</strong><span class="status ${d.clase}">${d.texto}</span></div>
        <dl class="ficha-list">
          <div><dt>Incluye</dt><dd>Abanico + funda</dd></div>
          <div><dt>Material</dt><dd>${esc(material(p))}</dd></div>
          <div><dt>Tamaño</dt><dd>${esc(p.tamano || cfg.tamano || "Abierto: 45 cm × 24 cm")}</dd></div>
          <div><dt>Pago</dt><dd>Transferencia o efectivo</dd></div>
          <div><dt>Entrega</dt><dd>A coordinar por WhatsApp</dd></div>
        </dl>
        ${p.proximo ? '<p class="ficha-note">Este modelo está en camino. Consultá su llegada o si se puede reservar.</p>' : ""}
        ${p.reservado ? `<p class="ficha-note">Unidades reservadas: ${Number(p.reservado)}. Disponibles para comprar: ${libres(p)}.</p>` : ""}
        <div class="ficha-actions">
          ${d.agotado ? '<span class="btn" aria-disabled="true">Agotado</span>' : `<a class="btn btn-wine" href="${linkWA(p)}" target="_blank" rel="noopener noreferrer">${etiquetaCompra(p)} por WhatsApp ↗</a>`}
          <button type="button" class="btn btn-line" data-share>Compartir</button>
        </div>
      </div>`;
    $$("[data-vista]", fichaBox).forEach(b => b.addEventListener("click", () => {
      const cut = $(".v-cut", fichaBox), ph = $(".v-photo", fichaBox);
      const verFoto = b.dataset.vista === "photo";
      if (cut) cut.hidden = verFoto; if (ph) ph.hidden = !verFoto;
      $$("[data-vista]", fichaBox).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    }));
    const share = $("[data-share]", fichaBox);
    if (share) share.addEventListener("click", () => compartir(p, share));
    if (typeof ficha.showModal === "function") ficha.showModal(); else ficha.setAttribute("open", "");
    document.body.classList.add("ficha-open");
    if (waFloat) waFloat.classList.add("hidden");
  }
  function cerrarFicha() {
    if (!ficha) return;
    if (ficha.open && typeof ficha.close === "function") ficha.close(); else ficha.removeAttribute("open");
  }
  async function compartir(p, btn) {
    const text = `Mirá el abanico ${p.nombre} de Abanicados: ${enPesos(precio(p))}`;
    const url = location.href.split("#")[0] + `#modelo=${encodeURIComponent(p.nombre)}`;
    if (navigator.share) { try { await navigator.share({ title: `Abanicados · ${p.nombre}`, text, url }); } catch (_) {} return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); btn.textContent = "Enlace copiado"; }
    catch (_) { window.prompt("Copiá este enlace:", url); }
  }
  if (grid) grid.addEventListener("click", e => {
    const t = e.target.closest("[data-detalle]");
    if (t) abrirFicha(Number(t.dataset.detalle));
  });
  if (ficha) {
    ficha.addEventListener("click", e => { if (e.target === ficha || e.target.closest("[data-close]")) cerrarFicha(); });
    ficha.addEventListener("close", () => { document.body.classList.remove("ficha-open"); actualizarFlotante(); });
  }

  /* WhatsApp flotante: se oculta sobre el pie (que ya tiene WhatsApp) */
  const waFloat = $(".wa-float");
  const footer = $(".footer");
  let pieVisible = false;
  function actualizarFlotante() { if (waFloat) waFloat.classList.toggle("hidden", pieVisible || (ficha && ficha.open)); }
  if (footer && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { pieVisible = e.isIntersecting; actualizarFlotante(); }).observe(footer);
  }

  /* Aparición suave de secciones */
  if ("IntersectionObserver" in window && !reducido) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(el => io.observe(el));
  } else $$(".reveal").forEach(el => el.classList.add("in"));

  render();

  /* Enlaces directos a un modelo: #modelo=Nombre */
  try {
    const h = decodeURIComponent(location.hash || "");
    if (h.startsWith("#modelo=")) {
      const p = catalogo.find(x => x.nombre.toLowerCase() === h.slice(8).toLowerCase());
      if (p) abrirFicha(p._id);
    }
  } catch (_) {}
})();
