/* ABANICADOS · Portada de abanicos + vitrina deslizante + catálogo. Fuente única de datos: products.js (CONFIG y PRODUCTOS). */
(() => {
  "use strict";
  const $ = (s, b = document) => b.querySelector(s);
  const $$ = (s, b = document) => Array.from(b.querySelectorAll(s));
  const cfg = (typeof CONFIG !== "undefined") ? CONFIG : {};
  const catalogo = (typeof PRODUCTOS !== "undefined" && Array.isArray(PRODUCTOS)) ? PRODUCTOS : [];
  catalogo.forEach((p, i) => { p._id = i; });
  const WA = cfg.whatsapp || "5493704548426";
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Tono de luz de cada recorte (solo presentación: el fondo toma este color) */
  const TONOS = { tinto: "#8f21bb", tokio: "#737e95", nero: "#8a6c4a", cobre: "#7a152b", brasa: "#ce3113", onda: "#8a6c4a",
    azucena: "#a64921", indigo: "#1d2991", oreo: "#8a6c4a", marimonia: "#8a6c4a", onix: "#8a6c4a", magnolia: "#cc5f5c",
    hibisco: "#7b6696", amsterdam: "#0053cf", rubi: "#b21620", esmeralda: "#007c9e", arena: "#d79a58", carmesi: "#88072a",
    ebano: "#8a6c4a", perla: "#8a6c4a", champagne: "#6b5746" };
  const NEUTRO = "#8a6c4a";
  const tono = p => (p.recorte && TONOS[p.recorte.split("/").pop()]) || NEUTRO;
  const ORDEN_COLECCIONES = ["Floré", "Rave", "Colores", "Dual", "Velvet", "Argentina"];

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
  const premium = p => p.tipo === "dual" || p.tipo === "velvet";
  const caracteristica = p => p.tipo === "dual" ? "Doble sublimado" : p.tipo === "velvet" ? "Acabado de terciopelo" : "";
  const material = p => p.tipo === "velvet" ? "Varillas de MDF de 3 mm y acabado de terciopelo" : "Varillas de MDF de 3 mm y tejido 100% poliéster";
  const linkWA = p => `https://wa.me/${WA}?text=${encodeURIComponent(p.proximo
    ? `Hola, vi el modelo ${p.nombre} de Abanicados como próximo ingreso. ¿Se puede reservar?`
    : `Hola, quiero consultar por el abanico ${p.nombre} de Abanicados.`)}`;
  const etiquetaCompra = p => p.proximo ? "Reservar" : "Lo quiero";
  const imgRecorte = (p, cls, sizes, extra = "") => `<img class="${cls}" src="${esc(p.recorte)}-720.webp" srcset="${esc(p.recorte)}-720.webp 720w, ${esc(p.recorte)}.webp 1400w" sizes="${sizes}" alt="Abanico ${esc(p.nombre)}" width="720" height="380" decoding="async" ${extra}>`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

  /* WhatsApp siempre desde CONFIG */
  $$(".js-wa").forEach(a => { a.href = a.href.replace(/wa\.me\/\d+/, `wa.me/${WA}`); });
  $$("[data-wa-visible]").forEach(el => { if (cfg.whatsappVisible) el.textContent = cfg.whatsappVisible; });

  /* ================= VITRINA ================= */
  const root = $("#vitrina");
  const items = catalogo.filter(p => p.recorte)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => ORDEN_COLECCIONES.indexOf(a.p.coleccion) - ORDEN_COLECCIONES.indexOf(b.p.coleccion) || a.i - b.i)
    .map(x => x.p);
  const N = items.length;
  const track = $(".v-track"), stage = $(".v-stage");
  const header = $(".site-header");
  let irA = () => {};

  if (root && N > 1) {
    track.style.setProperty("--n", N);
    const namesBox = $(".v-names"), cardsBox = $(".v-cards"), info = $(".v-info"), chipsBox = $(".v-chips");
    const count = $(".v-count"), now = $(".v-now"), bar = $(".v-progress span");
    $(".v-of").textContent = `/ ${String(N).padStart(2, "0")}`;

    namesBox.innerHTML = items.map(p => `<div class="v-name">${esc(p.nombre)}</div>`).join("");
    cardsBox.innerHTML = items.map((p, i) => `<button type="button" class="v-card" data-i="${i}" aria-label="Abanico ${esc(p.nombre)}"><span class="float">${imgRecorte(p, "", "(min-width: 860px) 50vw, 86vw", i < 2 ? 'fetchpriority="high"' : 'loading="lazy"')}</span></button>`).join("");
    const cols = ORDEN_COLECCIONES.filter(c => items.some(p => p.coleccion === c));
    const primero = c => items.findIndex(p => p.coleccion === c);
    chipsBox.innerHTML = cols.map(c => `<button type="button" data-col="${esc(c)}">${esc(c)}</button>`).join("");

    const nameEls = $$(".v-name", namesBox), cardEls = $$(".v-card", cardsBox), chipEls = $$("button", chipsBox);
    let actual = -1, pendiente = false;

    function pintarInfo(i) {
      const p = items[i], d = disponibilidad(p), car = caracteristica(p);
      info.innerHTML = `<div class="swap">
        <p class="v-col">${esc(p.coleccion)}${premium(p) ? " · Premium" : ""}</p>
        <h2 class="v-model">${esc(p.nombre)}</h2>
        ${car ? `<p class="v-feature">${esc(car)}</p>` : ""}
        <div class="v-row"><span class="v-price">${enPesos(precio(p))}</span><span class="status ${d.clase}">${d.texto}</span></div>
        <div class="v-actions">
          ${d.agotado || p.proximo ? `<a class="btn ${d.agotado ? "btn-ghost" : "btn-wine"}" href="${linkWA(p)}" target="_blank" rel="noopener noreferrer">${d.agotado ? "Consultar" : etiquetaCompra(p)} ↗</a>` : `<button type="button" class="btn btn-wine" data-cart-add="${p._id}">Agregar al carrito +</button>`}
          <button type="button" class="btn btn-ghost" data-ficha="${p._id}">Ver ficha</button>
        </div></div>`;
    }

    function actualizar() {
      pendiente = false;
      const r = track.getBoundingClientRect();
      const total = track.offsetHeight - stage.offsetHeight;
      const prog = clamp(-r.top / total, 0, 1);
      const f = prog * (N - 1);                 // i = abanico i al centro
      const w = stage.clientWidth;
      const ancho = w > 860 ? 0.5 : 0.8;

      cardEls.forEach((c, i) => {
        const d = i - f, ad = Math.abs(d);
        const n = nameEls[i];
        if (ad > 1.8) { c.style.opacity = 0; c.style.visibility = "hidden"; n.style.opacity = 0; return; }
        c.style.visibility = "visible";
        c.style.transform = `translate(-50%,-50%) translateX(${(d * w * ancho).toFixed(1)}px) translateZ(${(-ad * 200).toFixed(1)}px) rotateY(${(d * -32).toFixed(2)}deg) rotate(${(d * 7).toFixed(2)}deg) scale(${(1 - Math.min(ad, 1) * 0.22).toFixed(3)})`;
        c.style.opacity = clamp(1 - ad * 0.72, 0, 1);
        c.style.zIndex = String(20 - Math.round(ad * 4));
        n.style.transform = `translate(calc(-50% + ${(d * -38).toFixed(2)}vw),-50%)`;
        n.style.opacity = clamp(1 - ad * 1.5, 0, 1);
      });

      info.classList.add("on");
      count.classList.add("on");
      chipsBox.classList.toggle("on", prog < 0.999);

      const fi = clamp(f, 0, N - 1), i0 = Math.floor(fi), i1 = Math.min(i0 + 1, N - 1);
      root.style.setProperty("--accent", mezcla(tono(items[i0]), tono(items[i1]), fi - i0));

      const cerca = clamp(Math.round(f), 0, N - 1);
      if (cerca !== actual) {
        actual = cerca;
        pintarInfo(cerca);
        now.textContent = String(cerca + 1).padStart(2, "0");
        const col = items[cerca].coleccion;
        chipEls.forEach(b => b.setAttribute("aria-current", String(b.dataset.col === col)));
      }
      bar.style.transform = `scaleX(${prog.toFixed(4)})`;
    }
    const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);

    irA = i => {
      const total = track.offsetHeight - stage.offsetHeight;
      const top = track.getBoundingClientRect().top + scrollY + (i / (N - 1)) * total;
      scrollTo({ top, behavior: reducido ? "auto" : "smooth" });
    };
    cardsBox.addEventListener("click", e => {
      const c = e.target.closest(".v-card"); if (!c) return;
      const i = Number(c.dataset.i);
      if (i === actual) abrirFicha(items[i]._id); else irA(i);
    });
    chipsBox.addEventListener("click", e => { const b = e.target.closest("[data-col]"); if (b) irA(primero(b.dataset.col)); });
    info.addEventListener("click", e => { const b = e.target.closest("[data-ficha]"); if (b) abrirFicha(Number(b.dataset.ficha)); });
    actualizar();
  }

  /* ================= PORTADA ================= */
  const hero = $("#portada");
  let heroP = 1;
  if (hero) {
    const ht = $(".h-track", hero), hs = $(".h-stage", hero), fansBox = $(".h-fans", hero), palabras = $$(".h-word", hero);
    const fans = $$(".hf", hero).map(el => ({ el, rot: Number(el.dataset.rot), front: el.dataset.ring === "f" }));
    let mx = 0, my = 0, tx = 0, ty = 0, vis = true, pend = false;
    const dibujar = () => {
      pend = false;
      const r = ht.getBoundingClientRect(), total = ht.offsetHeight - hs.offsetHeight;
      const p = clamp(-r.top / total, 0, 1); heroP = p;
      mx += (tx - mx) * 0.09; my += (ty - my) * 0.09;
      const vh = innerHeight / 100;
      fans.forEach(({ el, rot, front }) => {
        const dep = front ? 16 : 7;
        const abre = rot * (1 + 0.42 * p), sube = -p * (front ? 14 : 20) * vh, esc = 1 + p * (front ? 0.12 : 0.18);
        el.style.transform = `translate3d(${(mx * dep).toFixed(1)}px,${(my * dep + sube).toFixed(1)}px,0) rotate(${abre.toFixed(2)}deg) scale(${esc.toFixed(3)})`;
      });
      const m = clamp((p - 0.3) / 0.4, 0, 1) * 100;
      hs.style.setProperty("--m", m.toFixed(1));
      fansBox.style.opacity = clamp(1 - (p - 0.7) * 4, 0, 1).toFixed(3);
      palabras.forEach(w => { w.style.opacity = clamp(1 - (p - 0.5) * 3, 0, 1).toFixed(3); w.style.transform = `translate3d(${(mx * -5).toFixed(1)}px,${(-p * 22 * vh).toFixed(1)}px,0) scale(${(1 + p * 0.06).toFixed(3)})`; });
            if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) pedirHero();
    };
    function pedirHero() { if (!pend && vis) { pend = true; requestAnimationFrame(dibujar); } }
    addEventListener("scroll", pedirHero, { passive: true });
    addEventListener("resize", pedirHero);
    if (!reducido) addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || !vis) return;
      tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; pedirHero();
    }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) pedirHero(); }, { rootMargin: "100px" }).observe(hero);
    dibujar();
  }

  /* Encabezado: se adapta al fondo que tiene detrás */
  const tonos = $$("[data-tone]");
  function cabecera() {
    if (!header) return;
    const y = header.offsetHeight / 2;
    let el = tonos.find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    let t = el ? el.dataset.tone : "dark";
    if (el === hero && heroP > 0.4) t = "dark";
    const sobreEscena = el === hero || (el && el.id === "vitrina");
    header.classList.toggle("light", t === "light");
    header.classList.toggle("wine", t === "wine");
    header.classList.toggle("solid", !sobreEscena);
    header.classList.toggle("hide-mark", Boolean(hero) && el === hero && heroP < 0.12);
  }
  addEventListener("scroll", cabecera, { passive: true });
  addEventListener("resize", cabecera);
  cabecera();

  /* Paralaje suave de las fotos de detalle y del abanico de la sección de compra */
  const paral = $$("[data-par]");
  const buyFan = $(".buy-fan");
  let paPend = false;
  function paralaje() {
    paPend = false;
    const h = innerHeight;
    paral.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) return;
      const c = (r.top + r.height / 2 - h / 2) / h;
      el.style.transform = `translate3d(0,${(c * Number(el.dataset.par) * h).toFixed(1)}px,0)`;
    });
    if (buyFan) {
      const r = buyFan.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) buyFan.style.transform = `translate3d(0,${(((r.top + r.height / 2 - h / 2) / h) * -90).toFixed(1)}px,0) rotate(${(-14 + ((r.top + r.height / 2 - h / 2) / h) * 8).toFixed(2)}deg)`;
    }
  }
  if (!reducido) {
    addEventListener("scroll", () => { if (!paPend) { paPend = true; requestAnimationFrame(paralaje); } }, { passive: true });
    addEventListener("resize", paralaje);
    paralaje();
  }

  /* ================= CATÁLOGO ================= */
  const grid = $("#grid"), countEl = $("#catalog-count"), colBox = $("#filtros-coleccion");
  const estado = { categoria: "todos", coleccion: null };
  const colecciones = ORDEN_COLECCIONES.filter(c => catalogo.some(p => p.coleccion === c))
    .concat([...new Set(catalogo.map(p => p.coleccion))].filter(c => c && !ORDEN_COLECCIONES.includes(c)));
  if (colBox) colBox.innerHTML = colecciones.map(c => `<button type="button" data-coleccion="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("");

  function tarjeta(p) {
    const d = disponibilidad(p);
    const cut = Boolean(p.recorte);
    const media = cut
      ? `${imgRecorte(p, "cut", "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw", 'loading="lazy"')}<img class="photo" src="${esc(p.imagen)}" alt="" loading="lazy" decoding="async" aria-hidden="true">`
      : `<img class="photo" src="${esc(p.imagen)}" alt="Abanico ${esc(p.nombre)}" loading="lazy" decoding="async">`;
    const tag = p.proximo ? "Próximo ingreso" : premium(p) ? "Premium" : "";
    return `<article class="card reveal${d.agotado ? " is-out" : ""}">
      <button type="button" class="card-open" data-detalle="${p._id}" aria-label="Ver ficha del abanico ${esc(p.nombre)}">
        <div class="card-media${cut ? " has-cut has-alt" : ""}" style="--t:${tono(p)}">${media}${tag ? `<span class="card-tag">${tag}</span>` : ""}</div>
        <div class="card-body">
          <p class="card-col">${esc(p.coleccion || "Abanicados")}</p>
          <h3 class="card-name">${esc(p.nombre)}</h3>
          <div class="card-row"><span class="card-price">${enPesos(precio(p))}</span><span class="status ${d.clase}">${d.texto}</span></div>
        </div>
      </button>
      ${d.agotado ? "" : p.proximo ? `<a class="card-buy" href="${linkWA(p)}" target="_blank" rel="noopener noreferrer">Reservar ↗</a>` : `<button type="button" class="card-buy cart-add" data-cart-add="${p._id}" aria-label="Agregar ${esc(p.nombre)} al carrito">Agregar al carrito <span aria-hidden="true">+</span></button>`}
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
    observar($$(".reveal", grid));
    const disp = lista.filter(p => !disponibilidad(p).agotado).length;
    if (countEl) countEl.textContent = estado.categoria === "todos" && !estado.coleccion
      ? (disp > 20 ? "Más de 20 diseños disponibles" : "Explorá los diseños del catálogo")
      : `${lista.length} ${lista.length === 1 ? "modelo" : "modelos"}`;
    $$("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(!estado.coleccion && b.dataset.filter === estado.categoria)));
    $$("[data-coleccion]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.coleccion === estado.coleccion)));
  }
  $$("[data-filter]").forEach(b => b.addEventListener("click", () => { estado.categoria = b.dataset.filter; estado.coleccion = null; render(); }));
  if (colBox) colBox.addEventListener("click", e => {
    const b = e.target.closest("[data-coleccion]"); if (!b) return;
    estado.coleccion = estado.coleccion === b.dataset.coleccion ? null : b.dataset.coleccion; estado.categoria = "todos"; render();
  });
  if (grid) grid.addEventListener("click", e => { const t = e.target.closest("[data-detalle]"); if (t) abrirFicha(Number(t.dataset.detalle)); });

  /* ================= FICHA ================= */
  const ficha = $("#ficha"), fichaBox = $("#ficha-content"), waFloat = $(".wa-float"), igFloat = $(".ig-float");
  function abrirFicha(id) {
    const p = catalogo[id];
    if (!p || !ficha || !fichaBox) return;
    const d = disponibilidad(p), car = caracteristica(p);
    fichaBox.innerHTML = `
      <div class="ficha-gallery" style="--t:${tono(p)}">
        <div class="ficha-view">
          ${p.recorte ? imgRecorte(p, "v-cut", "(min-width: 860px) 50vw, 90vw") : ""}
          <img class="v-photo" src="${esc(p.imagen)}" alt="Abanico ${esc(p.nombre)} en mano" ${p.recorte ? "hidden" : ""}>
        </div>
        ${p.recorte ? `<div class="ficha-thumbs" role="group" aria-label="Elegir foto"><button type="button" data-vista="cut" aria-pressed="true">Producto</button><button type="button" data-vista="photo" aria-pressed="false">En mano</button></div>` : ""}
      </div>
      <div class="ficha-info">
        <p class="ficha-col">${esc(p.coleccion || "Abanicados")}${premium(p) ? " · Premium" : ""}</p>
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
          ${d.agotado ? '<span class="btn" aria-disabled="true">Agotado</span>' : p.proximo ? `<a class="btn btn-wine" href="${linkWA(p)}" target="_blank" rel="noopener noreferrer">Reservar por WhatsApp ↗</a>` : `<button type="button" class="btn btn-wine" data-cart-add="${p._id}">Agregar al carrito +</button>`}
          <button type="button" class="btn btn-ghost" data-share>Compartir</button>
        </div>
      </div>`;
    $$("[data-vista]", fichaBox).forEach(b => b.addEventListener("click", () => {
      const foto = b.dataset.vista === "photo";
      const cut = $(".v-cut", fichaBox), ph = $(".v-photo", fichaBox);
      if (cut) cut.hidden = foto; if (ph) ph.hidden = !foto;
      $$("[data-vista]", fichaBox).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    }));
    const share = $("[data-share]", fichaBox);
    if (share) share.addEventListener("click", () => compartir(p, share));
    if (typeof ficha.showModal === "function") ficha.showModal(); else ficha.setAttribute("open", "");
    document.body.classList.add("ficha-open");
    flotante();
  }
  async function compartir(p, btn) {
    const text = `Mirá el abanico ${p.nombre} de Abanicados: ${enPesos(precio(p))}`;
    const url = location.href.split("#")[0] + `#modelo=${encodeURIComponent(p.nombre)}`;
    if (navigator.share) { try { await navigator.share({ title: `Abanicados · ${p.nombre}`, text, url }); } catch (_) {} return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); btn.textContent = "Enlace copiado"; }
    catch (_) { window.prompt("Copiá este enlace:", url); }
  }
  if (ficha) {
    ficha.addEventListener("click", e => {
      if (e.target === ficha || e.target.closest("[data-close]")) { if (ficha.open && ficha.close) ficha.close(); else ficha.removeAttribute("open"); }
    });
    ficha.addEventListener("close", () => { document.body.classList.remove("ficha-open"); flotante(); });
  }

  /* WhatsApp flotante: oculto en la portada (ya hay botones), en la ficha y en el pie */
  let pieVisible = false;
  function flotante() {
    if (!waFloat) return;
    const enPortada = scrollY < innerHeight * 0.5;
    const ocultar = pieVisible || enPortada || Boolean(ficha && ficha.open);
    waFloat.classList.toggle("hidden", ocultar);
    if (igFloat) igFloat.classList.toggle("hidden", ocultar);
  }
  addEventListener("scroll", flotante, { passive: true });
  const pie = $(".footer");
  if (pie && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { pieVisible = e.isIntersecting; flotante(); }).observe(pie);

  /* Aparición suave */
  const io = ("IntersectionObserver" in window && !reducido)
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" })
    : null;
  function observar(els) { els.forEach(el => io ? io.observe(el) : el.classList.add("in")); }
  const ioIn = ("IntersectionObserver" in window && !reducido)
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); ioIn.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" })
    : null;
  $$(".d-varillas, .d-medida, .d-funda").forEach(el => ioIn ? ioIn.observe(el) : el.classList.add("in"));
  const revelar = $$(".catalog-head, .d-telas li, .buy-steps li, .pay, .buy-cta");
  revelar.forEach(el => el.classList.add("reveal"));
  observar(revelar);


  /* ================= CARRITO ================= */
  const cartDialog = $("#cart"), cartItems = $("#cart-items"), cartFooter = $("#cart-footer");
  const cartSend = $("#cart-send"), cartTotal = $("#cart-total"), cartToast = $("#cart-toast");
  const cartKey = "abanicados-cart-v1";
  const cart = new Map();
  const maxCart = p => p && !p.proximo && !disponibilidad(p).agotado
    ? (p.stock == null ? 99 : libres(p)) : 0;
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (Array.isArray(saved)) saved.forEach(item => {
      if (!item || typeof item.nombre !== "string") return;
      const p = catalogo.find(x => x.nombre === item.nombre);
      if (!p) return;
      const qty = Math.min(maxCart(p), Math.max(0, Math.floor(Number(item.qty) || 0)));
      if (qty) cart.set(p.nombre, qty);
    });
  } catch (_) {}
  const cartRows = () => catalogo.filter(p => cart.has(p.nombre)).map(p => ({ p, qty: cart.get(p.nombre) }));
  let toastTimer;
  function notifyCart(message) {
    if (!cartToast) return;
    cartToast.textContent = message;
    cartToast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => cartToast.classList.remove("visible"), 2600);
  }
  function updateCart(focusKey) {
    const rows = cartRows();
    const units = rows.reduce((sum, x) => sum + x.qty, 0);
    const total = rows.reduce((sum, x) => sum + precio(x.p) * x.qty, 0);
    try { localStorage.setItem(cartKey, JSON.stringify(rows.map(({p,qty}) => ({ nombre: p.nombre, qty })))); } catch (_) {}
    $$("[data-cart-open]").forEach(b => {
      const count = $(".cart-count", b);
      if (count) count.textContent = String(units);
      b.setAttribute("aria-label", "Abrir carrito, " + units + (units === 1 ? " unidad" : " unidades"));
    });
    if (!cartItems || !cartFooter || !cartSend || !cartTotal) return;
    cartItems.innerHTML = rows.length ? rows.map(({p,qty}) => `
      <article class="cart-line">
        <img src="${esc(p.imagen)}" alt="" loading="lazy">
        <div class="cart-line-body">
          <h3>${esc(p.nombre)}</h3><p>${enPesos(precio(p))} c/u</p>
          <div class="cart-line-controls"><div class="cart-quantity" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
            <button type="button" data-cart-change="${p._id}" data-delta="-1" aria-label="Restar una unidad de ${esc(p.nombre)}">−</button>
            <span>${qty}</span>
            <button type="button" data-cart-change="${p._id}" data-delta="1" aria-label="Sumar una unidad de ${esc(p.nombre)}" ${qty >= maxCart(p) ? "disabled" : ""}>+</button>
          </div><button class="cart-remove" type="button" data-cart-remove="${p._id}">Quitar</button></div>
        </div><strong class="cart-line-total">${enPesos(precio(p)*qty)}</strong>
      </article>`).join("") : '<div class="cart-empty"><p>Tu carrito está vacío.</p><button type="button" class="btn btn-wine" data-cart-close>Seguir eligiendo</button></div>';
    cartFooter.hidden = !rows.length;
    cartTotal.textContent = enPesos(total);
    if (rows.length) {
      const lines = rows.map(({p,qty}) => "• " + qty + " × " + p.nombre + " — " + enPesos(precio(p)*qty));
      const message = ["¡Hola, Abanicados! Quiero consultar por este pedido:", "", ...lines, "", "Subtotal: " + enPesos(total), "¿Me confirman disponibilidad y coordinamos el pago y la entrega?"].join("\n");
      cartSend.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(message);
    } else cartSend.removeAttribute("href");
    if (focusKey && cartDialog?.open) {
      const [id,delta] = focusKey;
      const next = $(`[data-cart-change="${id}"][data-delta="${delta}"]:not(:disabled)`, cartItems)
        || $("[data-cart-change]",cartItems) || $("[data-cart-close]",cartItems) || $(".cart-close",cartDialog);
      if (next) next.focus({preventScroll:true});
    }
  }
  function changeCart(p, delta, fromCart = false) {
    if (!p || !maxCart(p)) return;
    const old = cart.get(p.nombre) || 0;
    const n = Math.min(maxCart(p), Math.max(0,old + delta));
    if (n === old) { if (!fromCart) notifyCart("No hay más unidades confirmadas de " + p.nombre); return; }
    if (n) cart.set(p.nombre,n); else cart.delete(p.nombre);
    updateCart(fromCart ? [p._id,delta] : undefined);
    if (!fromCart) notifyCart(p.nombre + " agregado al carrito");
  }
  function openCart() {
    if (!cartDialog || cartDialog.open) return;
    updateCart();
    if (typeof cartDialog.showModal === "function") cartDialog.showModal();
    else cartDialog.setAttribute("open", "");
    document.body.classList.add("cart-open");
  }
  function closeCart() {
    if (!cartDialog || !cartDialog.hasAttribute("open")) return;
    if (typeof cartDialog.close === "function") cartDialog.close();
    else { cartDialog.removeAttribute("open"); document.body.classList.remove("cart-open"); }
  }
  if (cartDialog) {
    cartDialog.addEventListener("click", e => {
      if (e.target === cartDialog) closeCart();
    });
    cartDialog.addEventListener("close", () => document.body.classList.remove("cart-open"));
  }
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-cart-add]");
    if (add) {
      const p = catalogo[Number(add.dataset.cartAdd)];
      if (p && maxCart(p)) {
        if (ficha?.open) ficha.close();
        changeCart(p,1);
        openCart();
      }
      return;
    }
    if (e.target.closest("[data-cart-open]")) { openCart(); return; }
    if (e.target.closest("[data-cart-close]")) { closeCart(); return; }
    const qty = e.target.closest("[data-cart-change]");
    if (qty) { changeCart(catalogo[Number(qty.dataset.cartChange)], Number(qty.dataset.delta), true); return; }
    const remove = e.target.closest("[data-cart-remove]");
    if (remove) {
      const p = catalogo[Number(remove.dataset.cartRemove)];
      if (p) { cart.delete(p.nombre); updateCart([p._id,-1]); }
    }
  });
  updateCart();

  render();
  flotante();

  /* Enlace directo a un modelo: #modelo=Nombre */
  try {
    const h = decodeURIComponent(location.hash || "");
    if (h.startsWith("#modelo=")) {
      const p = catalogo.find(x => x.nombre.toLowerCase() === h.slice(8).toLowerCase());
      if (p) abrirFicha(p._id);
    }
  } catch (_) {}
})();
