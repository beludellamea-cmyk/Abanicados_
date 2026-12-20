/* ABANICADOS · Vitrina cinematográfica.
   Cada recorte se vincula por nombre con PRODUCTOS (products.js). Precio, stock y disponibilidad
   salen de ese archivo; esta vitrina solo lee datos, no los modifica.
   Las variantes "alternativas" no se muestran para no duplicar productos. */
(() => {
  "use strict";
  const root = document.getElementById("vitrina");
  if (!root || typeof PRODUCTOS === "undefined") return;

  const VINCULOS = [
  {
    "archivo": "01_Violeta.webp",
    "producto": "Tinto",
    "color": "#8f21bb"
  },
  {
    "archivo": "02_Pinceladas_Blanco_Negro.webp",
    "producto": "Tokio",
    "color": "#737e95"
  },
  {
    "archivo": "03_Gris_Reticula_Dorada.webp",
    "producto": "Nero",
    "color": "#9a6a3a"
  },
  {
    "archivo": "04_Animal_Print_Rojo.webp",
    "producto": "Cobre",
    "color": "#7a152b"
  },
  {
    "archivo": "05_Pinceladas_Naranja_Rojo.webp",
    "producto": "Brasa",
    "color": "#ce3113"
  },
  {
    "archivo": "06_Rayas_Blanco_Negro.webp",
    "producto": "Onda",
    "color": "#9a6a3a"
  },
  {
    "archivo": "07_Floral_Naranja.webp",
    "producto": "Azucena",
    "color": "#a64921"
  },
  {
    "archivo": "08_Azul_Fucsia.webp",
    "producto": "Índigo",
    "color": "#1d2991"
  },
  {
    "archivo": "09_Manchas_Blanco_Negro.webp",
    "producto": "Oreo",
    "color": "#9a6a3a"
  },
  {
    "archivo": "10_Floral_Blanco_Negro.webp",
    "producto": "Marimonia",
    "color": "#9a6a3a"
  },
  {
    "archivo": "11_Negro_Liso.webp",
    "producto": "Ónix",
    "color": "#9a6a3a"
  },
  {
    "archivo": "12_Floral_Rosa_Madera.webp",
    "producto": "Magnolia",
    "color": "#cc5f5c"
  },
  {
    "archivo": "13_Hibiscos_Celeste.webp",
    "producto": "Hibisco",
    "color": "#7b6696"
  },
  {
    "archivo": "14_Azul_Electrico.webp",
    "producto": "Amsterdam",
    "color": "#0053cf"
  },
  {
    "archivo": "15_Rojo_Degradado_Madera.webp",
    "producto": "Rubí",
    "color": "#b21620"
  },
  {
    "archivo": "16_Turquesa.webp",
    "producto": "Esmeralda",
    "color": "#007c9e"
  },
  {
    "archivo": "17_Beige_Caramelo.webp",
    "producto": "Arena",
    "color": "#d79a58"
  },
  {
    "archivo": "18_Terciopelo_Bordo.webp",
    "producto": "Carmesí",
    "color": "#88072a"
  },
  {
    "archivo": "19_Terciopelo_Negro.webp",
    "producto": "Ébano",
    "color": "#9a6a3a"
  },
  {
    "archivo": "22_Terciopelo_Gris_Perlado.webp",
    "producto": "Perla",
    "color": "#9a6a3a"
  },
  {
    "archivo": "23_Terciopelo_Topo.webp",
    "producto": "Champagne",
    "color": "#6b5746"
  }
];

  const cfg = (typeof CONFIG !== "undefined") ? CONFIG : {};
  const numero = cfg.whatsapp || "5493704548426";
  const enPesos = n => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const precio = p => (p.tipo === "velvet" || p.tipo === "dual") ? cfg.precioPremium : cfg.precioStandard;
  const libres = p => Math.max(0, (Number(p.stock) || 0) - (Number(p.reservado) || 0));
  // Misma lógica que la grilla del catálogo (script.js).
  function disponibilidad(p) {
    if (p.proximo) return { texto: "Próximo ingreso", agotado: false, proximo: true };
    if (p.disponible && p.stock == null) return { texto: "Disponible", agotado: false };
    const n = libres(p);
    if (n === 0) return { texto: "Agotado", agotado: true };
    if (n === 1) return { texto: "Última unidad", agotado: false };
    return { texto: p.reservado ? `${n} disponibles` : "Disponible", agotado: false };
  }

  const items = VINCULOS
    .map(v => { const p = PRODUCTOS.find(x => x.nombre === v.producto); return p ? { ...v, p } : null; })
    .filter(Boolean);
  const N = items.length;
  if (N < 2) { root.hidden = true; return; }

  const track = root.querySelector(".vit-track");
  const stage = root.querySelector(".vit-stage");
  const namesBox = root.querySelector(".vit-names");
  const cardsBox = root.querySelector(".vit-cards");
  const info = root.querySelector(".vit-info");
  const dotsBox = root.querySelector(".vit-dots");
  const hint = root.querySelector(".vit-hint");
  const bar = root.querySelector(".vit-progress");
  const sparkBox = root.querySelector(".vit-spark");
  track.style.setProperty("--n", N);

  namesBox.innerHTML = items.map(x => `<div class="vit-name" aria-hidden="true">${esc(x.p.nombre)}</div>`).join("");
  cardsBox.innerHTML = items.map((x, i) => `<button type="button" class="vit-card" data-i="${i}" aria-label="Abanico ${esc(x.p.nombre)}"><div class="vit-float"><img src="images/cut/${esc(x.archivo)}" alt="Abanico ${esc(x.p.nombre)}" width="1600" height="1000" decoding="async" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}></div></button>`).join("");
  dotsBox.innerHTML = items.map((x, i) => `<button type="button" aria-label="Ir al abanico ${esc(x.p.nombre)}" data-i="${i}"></button>`).join("");
  sparkBox.innerHTML = Array.from({ length: 14 }, (_, i) =>
    `<i style="left:${(i * 37 + 11) % 96}%;top:${(i * 53 + 7) % 88}%;font-size:${8 + (i * 5) % 11}px;animation-delay:${(i * 0.45).toFixed(2)}s">✦</i>`).join("");

  const nameEls = Array.from(namesBox.children);
  const cardEls = Array.from(cardsBox.children);
  const dotEls = Array.from(dotsBox.children);

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mezcla = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let actual = -1, ticking = false;

  function pintarInfo(i) {
    const { p } = items[i];
    const d = disponibilidad(p);
    const pr = precio(p);
    const texto = d.proximo
      ? `Hola, vi el modelo ${p.nombre} de Abanicados como próximo ingreso. ¿Se puede reservar?`
      : `Hola, quiero consultar por el abanico ${p.nombre} de Abanicados.`;
    const msg = encodeURIComponent(texto);
    const etiqueta = d.agotado ? "Consultar" : d.proximo ? "Reservar" : "Lo quiero";
    info.innerHTML = `<div class="vit-swap">
      <p class="vit-meta">${esc(p.coleccion || "Abanicados")}</p>
      <h2 class="vit-modelo">${esc(p.nombre)}</h2>
      <div class="vit-row"><span class="vit-price">${enPesos(pr)}</span><span class="vit-status">${d.texto}</span></div>
      <div class="vit-actions">
        <a class="vit-btn vit-btn-main" href="https://wa.me/${numero}?text=${msg}" target="_blank" rel="noopener noreferrer">${etiqueta} ↗</a>
      </div>
      <a class="vit-more" href="#catalogo">Ver todo el catálogo ↓</a></div>`;
    info.classList.remove("swap"); void info.offsetWidth; info.classList.add("swap");
  }

  function actualizar() {
    ticking = false;
    const r = track.getBoundingClientRect();
    const total = track.offsetHeight - stage.offsetHeight;
    const prog = clamp(-r.top / total, 0, 1);
    const f = prog * (N - 1);
    const w = stage.clientWidth;

    items.forEach((x, i) => {
      const d = i - f, ad = Math.abs(d);
      const c = cardEls[i], n = nameEls[i];
      if (ad > 1.6) { c.style.opacity = 0; c.style.visibility = "hidden"; n.style.opacity = 0; return; }
      c.style.visibility = "visible";
      const tx = d * Math.min(w * 0.9, 620);
      c.style.transform = `translate(-50%,-50%) translateX(${tx}px) translateZ(${-ad * 160}px) rotateY(${d * -26}deg) rotate(${d * -4}deg) scale(${1 - Math.min(ad, 1) * 0.25})`;
      c.style.opacity = clamp(1 - ad * 0.8, 0, 1);
      c.style.zIndex = 10 - Math.round(ad * 3);
      n.style.transform = `translate(calc(-50% + ${d * -46}vw),-50%) scale(${1 + ad * 0.1})`;
      n.style.opacity = clamp(1 - ad * 1.3, 0, 1);
    });

    const i0 = clamp(Math.floor(f), 0, N - 1), i1 = Math.min(i0 + 1, N - 1);
    root.style.setProperty("--accent", mezcla(items[i0].color, items[i1].color, f - i0));

    const cerca = clamp(Math.round(f), 0, N - 1);
    if (cerca !== actual) {
      actual = cerca;
      pintarInfo(cerca);
      dotEls.forEach((b, i) => b.setAttribute("aria-current", i === cerca ? "true" : "false"));
    }
    bar.style.transform = `scaleX(${prog})`;
    hint.style.opacity = prog > 0.04 ? 0 : 1;
    document.body.classList.toggle("en-vitrina", r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5);
  }

  const pedir = () => { if (!ticking) { ticking = true; requestAnimationFrame(actualizar); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);

  function irA(i) {
    const total = track.offsetHeight - stage.offsetHeight;
    const top = track.getBoundingClientRect().top + scrollY + (i / (N - 1)) * total;
    scrollTo({ top, behavior: reducido ? "auto" : "smooth" });
  }
  dotsBox.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) irA(+b.dataset.i); });
  cardsBox.addEventListener("click", e => { const c = e.target.closest(".vit-card"); if (c) irA(+c.dataset.i); });

  actualizar();
})();
