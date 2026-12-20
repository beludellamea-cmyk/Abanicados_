/* =========================================================
   ABANICADOS · DATOS DEL CATÁLOGO
   Este es el único archivo que necesitás tocar para
   actualizar stock, precios, fotos, nombres o categorías.
   ========================================================= */

const CONFIG = {
  // WhatsApp en formato internacional, sin "+", sin espacios ni guiones.
  // 54 (Argentina) + 9 (celulares) + 3704548426
  whatsapp: "5493704548426",
  whatsappVisible: "370 454-8426",

  instagram: "abanicados_",
  ubicacion: "El Colorado, Formosa",

  // Solo existen dos precios. Cambialos acá y se actualiza todo el sitio.
  precioStandard: 17000,
  precioPremium: 18000,

  // Tamaño que se muestra en la ficha si el producto no define otro.
  tamano: "Abierto: 45 cm × 24 cm"
};

/*
  CÓMO CARGAR UN PRODUCTO
  -----------------------
  nombre:    nombre que se ve en la página.
  imagen:    ruta de la foto dentro de /images (sin barra inicial).
  coleccion: colección original (Floré, Rave, Argentina, Colores, Dual, Velvet).
  categoria: filtro donde aparece → "estampados" | "colores" | "premium".
  tipo:      "standard" | "dual" | "velvet".
             dual y velvet cobran precioPremium; standard cobra precioStandard.
  stock:     unidades reales en mano. 'Próximo ingreso' siempre usa stock 0.
             más de 1 → DISPONIBLE · 1 → ÚLTIMA UNIDAD · 0 → AGOTADO.
  reservado: unidades en existencia apartadas para clientes; no se ofrecen a la venta.
  proximo:   true cuando el modelo está en camino. No suma al stock disponible.
  disponible: true con stock null cuando hay disponibilidad confirmada sin cantidad informada.
  tamano:    (opcional) si algún modelo mide distinto, agregalo acá.
  recorte:   (opcional) foto sin fondo, sin extensión. Se usan recorte.webp y recorte-720.webp.
             Si un modelo no tiene recorte, se muestra su foto original.
*/

const PRODUCTOS = [
  // ---------- ESTAMPADOS ----------
  // Aire es de la cápsula Argentina (única de esa cápsula) → va en Estampados. NO es Premium.
  { nombre: "Aire",      imagen: "images/aire.jpg",      coleccion: "Argentina", categoria: "estampados", tipo: "standard", stock: 0 },

  { nombre: "Camelia",   imagen: "images/camelia.jpg",   coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Orquídea",  imagen: "images/orquidea.jpg",  coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Magnolia",  imagen: "images/magnolia.jpg", recorte: "images/recortes/magnolia",  coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: null, disponible: true },
  { nombre: "Marimonia", imagen: "images/marimonia.jpg", recorte: "images/recortes/marimonia", coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: null, disponible: true },
  { nombre: "Hibisco",   imagen: "images/hibisco.jpg", recorte: "images/recortes/hibisco",   coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: null, disponible: true },
  { nombre: "Azalea",    imagen: "images/azalea.jpg",    coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Azucena",   imagen: "images/azucena.webp", recorte: "images/recortes/azucena",   coleccion: "Floré",     categoria: "estampados", tipo: "standard", stock: null, disponible: true },

  { nombre: "Nairobi",   imagen: "images/nairobi.jpg",   coleccion: "Rave",      categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Tokio",     imagen: "images/tokio.jpg", recorte: "images/recortes/tokio",     coleccion: "Rave",      categoria: "estampados", tipo: "standard", stock: null, disponible: true },
  { nombre: "Florencia", imagen: "images/florencia.jpg", coleccion: "Rave",      categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Moscú",     imagen: "images/moscu.jpg",     coleccion: "Rave",      categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Turquía",   imagen: "images/turquia.jpg",   coleccion: "Rave",      categoria: "estampados", tipo: "standard", stock: 0 },
  { nombre: "Amsterdam", imagen: "images/amsterdam.webp", recorte: "images/recortes/amsterdam", coleccion: "Rave", categoria: "estampados", tipo: "standard", stock: null, disponible: true },
  { nombre: "Kyoto",     imagen: "images/kyoto.webp",     coleccion: "Rave", categoria: "estampados", tipo: "standard", stock: null, disponible: true },
  { nombre: "Tromso",    imagen: "images/tromso.webp",    coleccion: "Rave", categoria: "estampados", tipo: "standard", stock: null, disponible: true },

  // ---------- COLORES (lisos) ----------
  { nombre: "Esmeralda", imagen: "images/esmeralda.jpg", recorte: "images/recortes/esmeralda", coleccion: "Colores",   categoria: "colores",    tipo: "standard", stock: null, disponible: true },
  { nombre: "Rubí",      imagen: "images/rubi.jpg", recorte: "images/recortes/rubi",      coleccion: "Colores",   categoria: "colores",    tipo: "standard", stock: null, disponible: true },
  { nombre: "Arena",     imagen: "images/arena.jpg", recorte: "images/recortes/arena",     coleccion: "Colores",   categoria: "colores",    tipo: "standard", stock: null, disponible: true },
  { nombre: "Tinto",     imagen: "images/tinto.jpg", recorte: "images/recortes/tinto",     coleccion: "Colores",   categoria: "colores",    tipo: "standard", stock: null, disponible: true },
  { nombre: "Ónix",      imagen: "images/onix.jpg", recorte: "images/recortes/onix",      coleccion: "Colores",   categoria: "colores",    tipo: "standard", stock: null, disponible: true },

  // ---------- PREMIUM ----------
  // Colección Dual.
  { nombre: "Nimbo",     imagen: "images/nimbo.jpg",     coleccion: "Dual",      categoria: "premium",    tipo: "dual",     stock: 1 },
  { nombre: "Brasa",     imagen: "images/brasa.webp", recorte: "images/recortes/brasa",     coleccion: "Dual", categoria: "premium", tipo: "dual", stock: null, disponible: true },
  { nombre: "Índigo",    imagen: "images/indigo.webp", recorte: "images/recortes/indigo",    coleccion: "Dual", categoria: "premium", tipo: "dual", stock: null, disponible: true },
  { nombre: "Onda",      imagen: "images/onda.webp", recorte: "images/recortes/onda",      coleccion: "Dual", categoria: "premium", tipo: "dual", stock: null, disponible: true },
  { nombre: "Cobre",     imagen: "images/cobre.webp", recorte: "images/recortes/cobre",     coleccion: "Dual", categoria: "premium", tipo: "dual", stock: null, disponible: true },
  { nombre: "Oreo",      imagen: "images/oreo.webp", recorte: "images/recortes/oreo",      coleccion: "Dual", categoria: "premium", tipo: "dual", stock: null, disponible: true },
  { nombre: "Nero",      imagen: "images/nero.webp", recorte: "images/recortes/nero",      coleccion: "Dual", categoria: "premium", tipo: "dual", stock: null, disponible: true },

  // Velvet
  { nombre: "Ébano",     imagen: "images/ebano.jpg", recorte: "images/recortes/ebano",     coleccion: "Velvet",    categoria: "premium",    tipo: "velvet",   stock: 5, reservado: 1 },
  { nombre: "Carmesí",   imagen: "images/carmesi.jpg", recorte: "images/recortes/carmesi",   coleccion: "Velvet",    categoria: "premium",    tipo: "velvet",   stock: 0 },
  { nombre: "Champagne", imagen: "images/champagne.jpg", recorte: "images/recortes/champagne", coleccion: "Velvet",    categoria: "premium",    tipo: "velvet",   stock: 5 },
  { nombre: "Perla",     imagen: "images/perla.jpg", recorte: "images/recortes/perla",     coleccion: "Velvet",    categoria: "premium",    tipo: "velvet",   stock: 5 }
];
