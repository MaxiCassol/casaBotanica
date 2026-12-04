// src/app/lib/fetchProveedor.js
// Scrapea TODAS las páginas del catálogo del proveedor (Tienda Nube, HTML SSR)
// Next.js cachea cada fetch 1 hora automáticamente.

import * as cheerio from 'cheerio';

const BASE_URL = 'https://fluirbymirador.com.ar/productos';

function parsePrecio(texto) {
  const match = texto?.match(/\$[\d.,]+/);
  if (!match) return null;
  return match[0].replace(/,00$/, '');
}

function extraerProductos(html) {
  const $ = cheerio.load(html);
  const productos = [];

  $('.js-item-product[data-product-id]').each((_, el) => {
    const $el = $(el);
    const id = $el.attr('data-product-id');

    const $link = $el.find('a[href*="/productos/"]').first();
    const nombre =
      $link.attr('title') ||
      $el.find('.item-name').text().trim() ||
      $link.text().trim();
    if (!nombre) return;

    const precioRaw =
      $el.find('.js-price-display').first().text().trim() ||
      $el.find('[class*="price"]').not('[class*="old"]').not('[class*="crossed"]').first().text().trim();
    const precio = parsePrecio(precioRaw) || 'Consultar';

    const $img = $el.find('img').first();
    const imagen =
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('src') ||
      '';
    const imagenFinal = imagen.startsWith('http') ? imagen : '';

    const urlRaw = $link.attr('href') || '';
    const url = urlRaw ? urlRaw.split('?')[0] : '';

    const sinStock =
      $el.find('.add-to-cart[disabled]').length > 0 ||
      $el.find('[class*="sin-stock"], [class*="out-of-stock"]').length > 0;

    // ¿hay página siguiente?
    const hasNext = $('a[href*="/page/"]').length > 0;

    if (!sinStock && nombre && url) {
      productos.push({ id, nombre, precio, imagen: imagenFinal, url });
    }
  });

  // Detectar si hay página siguiente
  const $ = cheerio.load(html);
  // Ya usamos el $ de arriba, buscar href /page/
  const paginasSiguientes = [];
  $('a[href*="/productos/page/"]').each((_, a) => {
    paginasSiguientes.push($(a).attr('href'));
  });

  return { productos, paginasSiguientes };
}

async function fetchPagina(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; CasaBotanica/1.0)',
      Accept: 'text/html',
    },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} al obtener ${url}`);
  return res.text();
}

export async function getCatalogo() {
  const todosLosProductos = [];
  const visitadas = new Set();
  // Cola de páginas a visitar
  const cola = [`${BASE_URL}/`];

  try {
    while (cola.length > 0) {
      const url = cola.shift();
      if (visitadas.has(url)) continue;
      visitadas.add(url);

      const html = await fetchPagina(url);
      const $ = cheerio.load(html);

      // Extraer productos de esta página
      $('.js-item-product[data-product-id]').each((_, el) => {
        const $el = $(el);
        const id = $el.attr('data-product-id');
        if (todosLosProductos.find(p => p.id === id)) return; // deduplicar

        const $link = $el.find('a[href*="/productos/"]').first();
        const nombre =
          $link.attr('title') ||
          $el.find('.item-name').text().trim() ||
          $link.text().trim();
        if (!nombre) return;

        const precioRaw =
          $el.find('.js-price-display').first().text().trim() ||
          $el.find('[class*="price"]').not('[class*="old"]').not('[class*="crossed"]').first().text().trim();
        const precio = parsePrecio(precioRaw) || 'Consultar';

        const $img = $el.find('img').first();
        const imagen =
          $img.attr('data-src') ||
          $img.attr('data-lazy-src') ||
          $img.attr('src') ||
          '';
        const imagenFinal = imagen.startsWith('http') ? imagen : '';

        const urlRaw = $link.attr('href') || '';
        const productoUrl = urlRaw ? urlRaw.split('?')[0] : '';

        const sinStock =
          $el.find('.add-to-cart[disabled]').length > 0 ||
          $el.find('[class*="sin-stock"], [class*="out-of-stock"]').length > 0;

        if (!sinStock && nombre && productoUrl) {
          todosLosProductos.push({ id, nombre, precio, imagen: imagenFinal, url: productoUrl });
        }
      });

      // Agregar páginas siguiente a la cola
      $('a[href*="/productos/page/"]').each((_, a) => {
        const href = $(a).attr('href');
        if (href && !visitadas.has(href)) {
          cola.push(href);
        }
      });
    }
  } catch (err) {
    console.error('[Tienda] Error al obtener catálogo del proveedor:', err.message);
  }

  return todosLosProductos;
}
