# ABANICADOS · Sitio editorial

## Archivos
- `index.html`: estructura del sitio.
- `styles.css`: diseño (paleta marfil, arena, bordó, champagne y negro).
- `app.js`: colecciones, catálogo, filtros, ficha y WhatsApp.
- `products.js`: **el único archivo de datos.** Precios, stock, reservas, fotos y recortes.
- `images/`: fotos originales en mano. `images/recortes/`: fotos sin fondo (`nombre.webp` y `nombre-720.webp`).
- `fonts/`: tipografías Cormorant Garamond y Manrope (licencia OFL), alojadas en el sitio.
- `DESIGN.md`: dirección de arte.

## Agregar un recorte a un modelo
1. Guardá `images/recortes/nombre.webp` (unos 1400 px de ancho) y `images/recortes/nombre-720.webp`.
2. En `products.js`, agregá al modelo: `recorte: "images/recortes/nombre",`.
Si un modelo no tiene recorte, se muestra su foto original.

## Publicar en GitHub Pages
Subí el contenido de esta carpeta a la raíz del repositorio (rama `main`).
