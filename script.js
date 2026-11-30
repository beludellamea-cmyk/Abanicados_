/* ABANICADOS · Catálogo interactivo. La portada nunca bloquea el acceso. */
(() => {
  "use strict";
  const $ = (selector, base = document) => base.querySelector(selector);
  const $$ = (selector, base = document) => Array.from(base.querySelectorAll(selector));
  const grid = $("#grid");
  const modal = $("#product-modal");
  const modalContent = $("#modal-content");
  const filterPhrase = $("#filter-phrase");
  const catalogCount = $("#catalog-count");
  let filtro = "todos";

  const frases = {
    todos: "Un abanico para cada mood.",
    estampados: "Diseños que no pasan desapercibidos.",
    colores: "Una paleta para cada look.",
    premium: "El toque especial que transforma todo."
  };

  const limpiar = (value = "") => String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const catalogo = (typeof PRODUCTOS !== "undefined" && Array.isArray(PRODUCTOS)) ? PRODUCTOS : [];
  const config = (typeof CONFIG !== "undefined") ? CONFIG : {};
  const whatsapp = config.whatsapp || "5493704548426";
  const enPesos = (n) => new Intl.NumberFormat("es-AR", {style: "currency", currency: "ARS", maximumFractionDigits: 0}).format(n);
  const precio = (p) => (p.tipo === "velvet" || p.tipo === "dual") ? config.precioPremium : config.precioStandard;
  const libres = (p) => Math.max(0, (Number(p.stock) || 0) - (Number(p.reservado) || 0));

  function disponibilidad(p) {
    if (p.proximo) return { texto: "Próximo ingreso", clase: "soon", agotado: false };
    if (p.disponible && p.stock == null) return { texto: "Disponible", clase: "ok", agotado: false };
    const n = libres(p);
    if (n === 0) return { texto: "Agotado", clase: "out", agotado: true };
    if (n === 1) return { texto: "Última unidad", clase: "last", agotado: false };
    return { texto: p.reservado ? `${n} disponibles` : "Disponible", clase: "ok", agotado: false };
  }
  function coleccionDe(p) {
    if (p.tipo === "dual") return "Dual · Premium";
    if (p.tipo === "velvet") return "Velvet · Premium";
    return p.coleccion || "Abanicados";
  }
  function caracteristica(p) {
    if (p.tipo === "dual") return "Doble sublimado";
    if (p.tipo === "velvet") return "Acabado de terciopelo";
    return "";
  }
  function material(p) {
    return p.tipo === "velvet" ? "Varillas de MDF de 3 mm y acabado de terciopelo" : "Varillas de MDF de 3 mm y tejido 100% poliéster";
  }
  function linkWhatsApp(p) {
    const texto = p.proximo
      ? `Hola, vi el modelo ${p.nombre} de Abanicados como próximo ingreso. ¿Se puede reservar?`
      : `Hola, quiero consultar por el abanico ${p.nombre} de Abanicados.`;
    return `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`;
  }

  catalogo.forEach((p, index) => { p._id = index; });

  function tarjeta(p) {
    const d = disponibilidad(p);
    const caracter = caracteristica(p);
    return `<article class="card${d.agotado ? " is-out" : ""}${p.proximo ? " is-soon" : ""}">
      <button class="card-photo" type="button" data-detalle="${p._id}" aria-label="Ver detalles del abanico ${limpiar(p.nombre)}">
        <img src="${limpiar(p.imagen)}" alt="Abanico ${limpiar(p.nombre)}" loading="lazy" decoding="async">
        <span class="card-photo-label">${p.proximo ? "PRÓXIMO INGRESO" : limpiar(coleccionDe(p))}</span>
      </button>
      <button class="card-body" type="button" data-detalle="${p._id}" aria-label="Más información sobre ${limpiar(p.nombre)}">
        <p class="card-collection">${limpiar(p.coleccion || "Abanicados")}</p>
        <h3 class="card-name">${limpiar(p.nombre)}</h3>
        ${caracter ? `<p class="card-feature">${limpiar(caracter)}</p>` : ""}
        <div class="card-row"><p class="card-price">${enPesos(precio(p))}</p><span class="status status-${d.clase}">${d.texto}</span></div>
      </button>
    </article>`;
  }

  function render() {
    if (!grid) return;
    if (!catalogo.length) {
      grid.innerHTML = '<p class="catalog-loading">No se pudo cargar el catálogo. Actualizá la página para volver a intentarlo.</p>';
      return;
    }
    const lista = catalogo.filter(p => filtro === "todos" || p.categoria === filtro).slice().sort((a,b) => {
      const orden = p => p.proximo ? 1 : disponibilidad(p).agotado ? 2 : 0;
      return orden(a) - orden(b) || Number(b.tipo === "dual") - Number(a.tipo === "dual");
    });
    grid.innerHTML = lista.map(tarjeta).join("");
    if (filterPhrase) filterPhrase.textContent = frases[filtro] || frases.todos;
    if (catalogCount) catalogCount.textContent = `${lista.length} ${lista.length === 1 ? "modelo" : "modelos"}`;
  }

  $$(".filters button").forEach(btn => {
    btn.addEventListener("click", () => {
      filtro = btn.dataset.filter;
      $$(".filters button").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    });
  });

  function abrirDetalle(id) {
    const p = catalogo[id];
    if (!p || !modal || !modalContent) return;
    const d = disponibilidad(p);
    const caracter = caracteristica(p);
    modalContent.innerHTML = `<img class="detail-photo" src="${limpiar(p.imagen)}" alt="Abanico ${limpiar(p.nombre)}">
      <div class="detail">
        <p class="detail-kicker">${limpiar(coleccionDe(p))}</p>
        <h2 id="modal-title" class="detail-name">${limpiar(p.nombre)}</h2>
        ${caracter ? `<p class="detail-feature">${limpiar(caracter)}</p>` : ""}
        <p class="detail-price">${enPesos(precio(p))}</p>
        <dl class="detail-list">
          <div><dt>Disponibilidad</dt><dd>${limpiar(d.texto)}</dd></div>
          <div><dt>Incluye</dt><dd>Abanico + funda</dd></div>
          <div><dt>Material</dt><dd>${limpiar(material(p))}</dd></div>
          <div><dt>Tamaño</dt><dd>${limpiar(p.tamano || config.tamano || "Abierto: 45 cm × 24 cm")}</dd></div>
          <div><dt>Pago</dt><dd>Transferencia o efectivo</dd></div>
          <div><dt>Entrega</dt><dd>A coordinar por WhatsApp</dd></div>
        </dl>
        ${p.proximo ? '<p class="detail-preorder">Este modelo está en camino. Consultá su llegada o posibilidad de reserva.</p>' : ""}
        ${p.reservado ? `<p class="detail-reserved">Unidades reservadas: ${Number(p.reservado)}. Disponibles para comprar: ${libres(p)}.</p>` : ""}
        <div class="detail-actions">
          ${d.agotado ? '<span class="action-primary disabled">AGOTADO</span>' : `<a href="${linkWhatsApp(p)}" target="_blank" rel="noopener noreferrer" class="action-primary">${p.proximo ? "CONSULTAR / RESERVAR" : "LO QUIERO"} ↗</a>`}
          <button type="button" class="action-secondary" data-share>COMPARTIR MODELO</button>
        </div>
      </div>`;
    const share = $("[data-share]", modalContent);
    if (share) share.addEventListener("click", () => compartir(p));
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    document.body.classList.add("modal-open");
  }

  function cerrarDetalle() {
    if (!modal) return;
    if (modal.open && typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
    document.body.classList.remove("modal-open");
  }

  async function compartir(p) {
    const text = `Mirá el abanico ${p.nombre} de Abanicados: ${enPesos(precio(p))}`;
    const url = location.href.split("#")[0] + `#modelo=${encodeURIComponent(p.nombre)}`;
    if (navigator.share) {
      try { await navigator.share({ title: `Abanicados · ${p.nombre}`, text, url }); } catch (_) {}
      return;
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); alert("Enlace copiado."); }
    catch (_) { window.prompt("Copiá este enlace:", url); }
  }

  if (grid) grid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-detalle]");
    if (trigger) abrirDetalle(Number(trigger.dataset.detalle));
  });
  if (modal) {
    modal.addEventListener("click", event => {
      if (event.target === modal || event.target.closest("[data-close]")) cerrarDetalle();
    });
    modal.addEventListener("close", () => document.body.classList.remove("modal-open"));
  }
  render();

  // Enlaces directos a modelos, sin depender de la animación de portada.
  try {
    const hash = decodeURIComponent(location.hash || "");
    if (hash.startsWith("#modelo=")) {
      const nombre = hash.slice(8);
      const p = catalogo.find(x => x.nombre.toLowerCase() === nombre.toLowerCase());
      if (p) abrirDetalle(p._id);
    }
  } catch (_) { /* Un enlace mal formado no debe interrumpir el catálogo. */ }
})();


/* Animación decorativa independiente: nunca bloquea el catálogo. */
(() => {
  "use strict";
  const iniciar = () => {
    const splash = document.getElementById("intro");
    const fan = document.getElementById("intro-fan");
    const logo = document.querySelector(".logo .logo-fan");
    if (!splash || !fan || !logo) return;
    let terminado = false;
    const terminar = () => {
      if (terminado) return;
      terminado = true;
      splash.classList.add("intro-dismiss");
      logo.style.animation = "none";
      logo.style.opacity = "1";
      window.setTimeout(() => splash.remove(), 220);
    };
    // Ruta de seguridad aunque una animación no pueda iniciarse o completarse.
    window.setTimeout(terminar, 1700);
    const reducida = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducida || window.location.hash) { terminar(); return; }
    window.setTimeout(() => {
      try {
        if (!fan.animate) { terminar(); return; }
        const a = fan.getBoundingClientRect();
        const b = logo.getBoundingClientRect();
        const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
        const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
        const scale = Math.min(b.width / a.width, b.height / a.height);
        if (![dx,dy,scale].every(Number.isFinite)) { terminar(); return; }
        const viaje = fan.animate([
          {transform:"translate3d(0,0,0) scale(1)",opacity:1},
          {transform:"translate3d(0,-10px,0) scale(.98)",opacity:1,offset:.16},
          {transform:`translate3d(${dx}px,${dy}px,0) scale(${scale})`,opacity:1}
        ],{duration:400,easing:"cubic-bezier(.2,.75,.23,1)",fill:"forwards"});
        viaje.finished.then(terminar).catch(terminar);
      } catch (_) { terminar(); }
    }, 900);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, {once:true});
  else iniciar();
})();


/* Glam Party: destellos dorados al tocar y al desplazar. Solo decorativo. */
(() => {
  "use strict";
  const redes = document.querySelector(".floating-social");
  const reducida = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const sinAnimar = () => reducida.matches || !Element.prototype.animate;
  let activos = 0;

  function destello(x, y, dx, dy, tam, duracion) {
    if (activos >= 80) return;
    const s = document.createElement("span");
    s.className = "spark";
    s.setAttribute("aria-hidden", "true");
    s.style.cssText = `left:${x}px;top:${y}px;--s:${tam}px`;
    // La ficha abierta está en una capa superior: el destello se agrega dentro de ella.
    (document.querySelector("dialog[open]") || document.body).appendChild(s);
    activos++;
    const fin = () => { s.remove(); activos--; };
    s.animate([
      { transform: "translate(0,0) scale(.2) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * .7}px,${dy * .7}px) scale(1) rotate(60deg)`, opacity: 1, offset: .45 },
      { transform: `translate(${dx}px,${dy}px) scale(.3) rotate(110deg)`, opacity: 0 }
    ], { duration: duracion, easing: "ease-out" }).finished.then(fin, fin);
  }

  // Solo toques o clics: si el dedo se mueve para desplazar, no hay estallido.
  let inicio = null;
  document.addEventListener("pointerdown", e => {
    inicio = { x: e.clientX, y: e.clientY };
    const el = e.target.closest && e.target.closest(".card, .btn, .filters button, .action-primary, .action-secondary");
    if (!el) return;
    el.classList.remove("shine");
    void el.offsetWidth;
    el.classList.add("shine");
    window.setTimeout(() => el.classList.remove("shine"), 950);
  }, { passive: true });
  document.addEventListener("pointerup", e => {
    if (!inicio || sinAnimar() || Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 12) return;
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16 + Math.random() * .5;
      const r = 26 + Math.random() * 52;
      destello(e.clientX, e.clientY, Math.cos(a) * r, Math.sin(a) * r, 9 + Math.random() * 15, 600 + Math.random() * 250);
    }
  }, { passive: true });

  let ultimo = 0, espera;
  window.addEventListener("scroll", () => {
    if (redes) {
      redes.classList.add("is-scrolling");
      window.clearTimeout(espera);
      espera = window.setTimeout(() => redes.classList.remove("is-scrolling"), 500);
    }
    const ahora = Date.now();
    if (sinAnimar() || ahora - ultimo < 90) return;
    ultimo = ahora;
    // Partículas en los bordes, para no tapar los abanicos.
    const borde = Math.random() < .5 ? 4 + Math.random() * 14 : window.innerWidth - 18 - Math.random() * 14;
    destello(borde, Math.random() * window.innerHeight, 0, -35, 9 + Math.random() * 9, 900);
  }, { passive: true });

  // Brillos suaves en los bordes de la pantalla, aunque no se toque nada.
  window.setInterval(() => {
    if (sinAnimar() || document.hidden || document.getElementById("intro")) return;
    const ancho = window.innerWidth;
    const x = Math.random() < .5 ? 5 + Math.random() * 18 : ancho - 5 - Math.random() * 18;
    destello(x, Math.random() * window.innerHeight, 0, -18, 10 + Math.random() * 12, 1300);
  }, 450);

  // Chispas que salen del borde del abanico mientras se abre en la entrada.
  const abanico = document.getElementById("intro-fan");
  if (abanico && !sinAnimar() && !window.location.hash) {
    let tandas = 0;
    const lluvia = window.setInterval(() => {
      if (++tandas > 7 || !document.getElementById("intro")) { window.clearInterval(lluvia); return; }
      const r = abanico.getBoundingClientRect();
      const escala = r.width / 600;
      for (let i = 0; i < 4; i++) {
        const a = (Math.random() * 146 - 73) * Math.PI / 180;
        const x = r.left + (300 + Math.sin(a) * 258) * escala;
        const y = r.top + (363 - Math.cos(a) * 258) * escala;
        const largo = 20 + Math.random() * 45;
        destello(x, y, Math.sin(a) * largo, -Math.cos(a) * largo, 10 + Math.random() * 16, 350);
      }
    }, 130);
  }
})();
