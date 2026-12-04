// src/app/lib/fetchProveedor.js
// Scrapea el catálogo del proveedor (Tienda Nube, HTML SSR)
// Next.js cachea el fetch 1 hora automáticamente.

import * as cheerio from 'cheerio';

const PROVEEDOR_URL = 'https://fluirbymirador.com.ar/productos/';

function parsePrecio(texto) {
  const match = texto?.match(/\$[\d.,]+/);
  if (!match) return null;
  return match[0].replace(/,00$/, '');
}

export async function getCatalogo() {
  let html;
  try {
    const res = await fetch(PROVEEDOR_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CasaBotanica/1.0)',
        Accept: 'text/html',
      },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (err) {
    console.error('[Tienda] Error al obtener catálogo del proveedor:', err.message);
    return [];
  }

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

    if (!sinStock && nombre && url) {
      productos.push({ id, nombre, precio, imagen: imagenFinal, url });
    }
  });

  return productos;
}
