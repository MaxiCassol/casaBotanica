// src/app/lib/fetchProveedor.js
// Scrapea el catálogo del proveedor con categorías.
// cheerio se importa dinámicamente para evitar bundling con Turbopack.

const BASE = 'https://fluirbymirador.com.ar';
const MAX_PAGINAS = 6;      // límite por seguridad
const TIMEOUT_MS  = 8000;   // 8s por request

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
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'es-AR,es;q=0.9',
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
  return res.text();
}

function extractarIds(html, load) {
  const $ = load(html);
  const ids = new Set();
  // Selectores estándar de Tienda Nube
  $('[data-product-id]').each((_, el) => {
    const id = $(el).attr('data-product-id');
    if (id) ids.add(id);
  });
  return ids;
}

function extractarProductos(html, load) {
  const $ = load(html);
  const productos = [];

  // Tienda Nube usa .js-item-product o .item-product con data-product-id
  const $items = $('[data-product-id]');
  console.log(`[Tienda] Items encontrados en página: ${$items.length}`);

  $items.each((_, el) => {
    const $el = $(el);
    const id = $el.attr('data-product-id');
    if (!id) return;

    // Nombre: buscar en title del link, o texto del link, o data-product-name
    const nombre =
      $el.attr('data-product-name') ||
      $el.find('a[href*="/productos/"]').first().attr('title') ||
      $el.find('.item-name, .product-name, h3, h2').first().text().trim() ||
      $el.find('a[href*="/productos/"]').first().text().trim();
    if (!nombre) return;

    // Precio
    const precioRaw =
      $el.find('.js-price-display, [class*="price"]:not([class*="old"]):not([class*="crossed"]):not([class*="compare"])').first().text().trim();
    const precio = parsePrecio(precioRaw) || 'Consultar';

    // Imagen: intentar data-src, src, srcset
    // Buscar imagen en múltiples lugares: data-src, srcset, noscript, data-image, src
    const $img = $el.find('img').first();
    
    // 1. Atributos directos del img
    let imagen =
      $img.attr('data-src') ||
      $img.attr('data-lazy-src') ||
      $img.attr('data-original') ||
      $img.attr('data-image') || '';

    // 2. srcset: tomar la primera URL
    if (!imagen) {
      const srcset = $img.attr('srcset') || $img.attr('data-srcset') || '';
      if (srcset) imagen = srcset.trim().split(/[,\s]+/)[0] || '';
    }

    // 3. noscript: imagen sin lazy loading
    if (!imagen) {
      const $noscript = $el.find('noscript');
      if ($noscript.length) {
        const m = $noscript.html()?.match(/src=["']([^"']+mitiendanube[^"']+)["']/);
        if (m) imagen = m[1];
      }
    }

    // 4. data-image en el link padre
    if (!imagen) {
      imagen = $el.find('a[data-image]').first().attr('data-image') || '';
    }

    // 5. Fallback: src del img (a veces ya cargado)
    if (!imagen) {
      const src = $img.attr('src') || '';
      if (src.includes('mitiendanube')) imagen = src;
    }

    const imagenFinal = imagen.startsWith('http') ? imagen : (imagen.startsWith('//') ? `https:${imagen}` : '');

    // URL del producto
    const href = ($el.find('a[href*="/productos/"]').first().attr('href') || '').split('?')[0];
    if (!href) return;
    const url = href.startsWith('http') ? href : `${BASE}${href}`;

    // Sin stock
    const sinStock =
      $el.find('.add-to-cart[disabled]').length > 0 ||
      $el.find('[class*="sin-stock"], [class*="out-of-stock"], [class*="no-stock"]').length > 0;

    if (!sinStock) {
      productos.push({ id, nombre, precio, imagen: imagenFinal, url, categoria: null });
    }
  });

  // Páginas siguientes
  const siguientes = new Set();
  $('a[href*="/page/"], a[href*="?page="]').each((_, a) => {
    const href = $(a).attr('href');
    if (href) siguientes.add(href.startsWith('http') ? href : `${BASE}${href}`);
  });

  return { productos, siguientes: [...siguientes] };
}

async function scrapearListado(urlInicial, load) {
  const todos = [];
  const visitadas = new Set();
  const cola = [urlInicial];

  while (cola.length > 0 && visitadas.size < MAX_PAGINAS) {
    const url = cola.shift();
    if (visitadas.has(url)) continue;
    visitadas.add(url);

    console.log(`[Tienda] Scrapeando: ${url}`);
    const html = await fetchHtml(url);
    const { productos, siguientes } = extractarProductos(html, load);
    todos.push(...productos);
    siguientes.forEach(s => { if (!visitadas.has(s)) cola.push(s); });
  }

  return todos;
}

async function idsDeCategoria(slug, load) {
  const ids = new Set();
  const visitadas = new Set();
  const cola = [`${BASE}/${slug}/`];

  while (cola.length > 0 && visitadas.size < 3) {
    const url = cola.shift();
    if (visitadas.has(url)) continue;
    visitadas.add(url);

    try {
      const html = await fetchHtml(url);
      extractarIds(html, load).forEach(id => ids.add(id));
      const $ = load(html);
      $('a[href*="/page/"], a[href*="?page="]').each((_, a) => {
        const href = $(a).attr('href');
        if (href && !visitadas.has(href)) {
          cola.push(href.startsWith('http') ? href : `${BASE}${href}`);
        }
      });
    } catch (e) {
      console.warn(`[Tienda] Categoría ${slug} sin acceso: ${e.message}`);
    }
  }

  return ids;
}

export async function getCatalogo() {
  try {
    console.log('[Tienda] Iniciando getCatalogo...');
    const { load } = await import('cheerio');

    const productos = await scrapearListado(`${BASE}/productos/`, load);
    console.log(`[Tienda] Productos scrapeados: ${productos.length}`);

    if (productos.length === 0) {
      console.warn('[Tienda] Sin productos — verificar selectores o acceso al proveedor');
      return [];
    }

    const mapaCategoria = new Map();
    await Promise.all(
      CATEGORIAS.map(async ({ slug, label }) => {
        const ids = await idsDeCategoria(slug, load);
        ids.forEach(id => {
          if (!mapaCategoria.has(id)) mapaCategoria.set(id, label);
        });
      })
    );

    const resultado = productos.map(p => ({
      ...p,
      categoria: mapaCategoria.get(p.id) || 'Otros',
    }));
    console.log(`[Tienda] Catálogo listo: ${resultado.length} productos`);
    return resultado;

  } catch (err) {
    console.error('[Tienda] Error en getCatalogo:', err.name, err.message);
    return [];
  }
}
