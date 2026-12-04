// src/app/lib/fetchProveedor.js
// Scrapea el catálogo completo del proveedor con categorías.
// Cada fetch se cachea 1 hora en Next.js.

import * as cheerio from 'cheerio';

const BASE = 'https://fluirbymirador.com.ar';

export const CATEGORIAS = [
  { slug: 'alfombras',                  label: 'Alfombras' },
  { slug: 'iluminacion1',               label: 'Iluminación' },
  { slug: 'muebles1',                   label: 'Muebles' },
  { slug: 'decoracion-y-arte',          label: 'Decoración y Arte' },
  { slug: 'mesa-y-bazar',               label: 'Mesa y Bazar' },
  { slug: 'bano',                       label: 'Baño' },
  { slug: 'joyeria-y-accesorios',       label: 'Accesorios' },
  { slug: 'potes-y-esculturas-de-piedra-wcl6c', label: 'Piedra y Esculturas' },
];

function parsePrecio(texto) {
  const match = texto?.match(/\$[\d.,]+/);
  if (!match) return null;
  return match[0].replace(/,00$/, '');
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CasaBotanica/1.0)', Accept: 'text/html' },
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
  return res.text();
}

function extractarIds(html) {
  const $ = cheerio.load(html);
  return new Set(
    [...$('.js-item-product[data-product-id]')].map(el => $(el).attr('data-product-id'))
  );
}

function extractarProductos(html) {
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
      $img.attr('data-src') || $img.attr('data-lazy-src') || $img.attr('src') || '';
    const imagenFinal = imagen.startsWith('http') ? imagen : '';

    const url = ($link.attr('href') || '').split('?')[0];

    const sinStock =
      $el.find('.add-to-cart[disabled]').length > 0 ||
      $el.find('[class*="sin-stock"], [class*="out-of-stock"]').length > 0;

    if (!sinStock && nombre && url) {
      productos.push({ id, nombre, precio, imagen: imagenFinal, url, categoria: null });
    }
  });

  // Páginas siguientes en este listado
  const siguientes = [];
  $('a[href*="/page/"]').each((_, a) => siguientes.push($(a).attr('href')));

  return { productos, siguientes: [...new Set(siguientes)] };
}

// Recorre todas las páginas de un listado (productos o categoría)
async function scrapearListado(urlInicial) {
  const todos = [];
  const visitadas = new Set();
  const cola = [urlInicial];

  while (cola.length > 0) {
    const url = cola.shift();
    if (visitadas.has(url)) continue;
    visitadas.add(url);

    const html = await fetchHtml(url);
    const { productos, siguientes } = extractarProductos(html);
    todos.push(...productos);
    siguientes.forEach(s => { if (!visitadas.has(s)) cola.push(s); });
  }

  return todos;
}

// Obtiene sólo los IDs de productos de una categoría (todas sus páginas)
async function idsDeCategoria(slug) {
  const ids = new Set();
  const visitadas = new Set();
  const cola = [`${BASE}/${slug}/`];

  while (cola.length > 0) {
    const url = cola.shift();
    if (visitadas.has(url)) continue;
    visitadas.add(url);

    try {
      const html = await fetchHtml(url);
      extractarIds(html).forEach(id => ids.add(id));
      const $ = cheerio.load(html);
      $('a[href*="/page/"]').each((_, a) => {
        const href = $(a).attr('href');
        if (href && !visitadas.has(href)) cola.push(href);
      });
    } catch { /* categoría sin productos, ignorar */ }
  }

  return ids;
}

export async function getCatalogo() {
  try {
    // 1. Scrapear todos los productos (con paginación)
    const productos = await scrapearListado(`${BASE}/productos/`);

    // 2. Para cada categoría, obtener qué IDs pertenecen a ella
    const mapaCategoria = new Map(); // id → label
    await Promise.all(
      CATEGORIAS.map(async ({ slug, label }) => {
        const ids = await idsDeCategoria(slug);
        ids.forEach(id => {
          if (!mapaCategoria.has(id)) mapaCategoria.set(id, label);
        });
      })
    );

    // 3. Asignar categoría a cada producto
    return productos.map(p => ({
      ...p,
      categoria: mapaCategoria.get(p.id) || 'Otros',
    }));
  } catch (err) {
    console.error('[Tienda] Error al obtener catálogo:', err.message);
    return [];
  }
}
