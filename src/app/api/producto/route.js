import { NextResponse } from 'next/server';

function normalizarUrl(str) {
  if (!str || str.startsWith('data:') || str.trim() === '') return '';
  if (str.startsWith('http')) return str;
  if (str.startsWith('//')) return `https:${str}`;
  return '';
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const productoUrl = searchParams.get('url');

  if (!productoUrl || !productoUrl.includes('fluirbymirador.com.ar')) {
    return NextResponse.json({ error: 'URL inválida' }, { status: 400 });
  }

  try {
    const res = await fetch(productoUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'es-AR,es;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 1800 },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = await res.text();
    const { load } = await import('cheerio');
    const $ = load(html);

    // Galería de imágenes — intentar varios selectores de Tienda Nube
    const imagenes = [];
    const seen = new Set();

    function addUrl(raw) {
      const url = normalizarUrl(raw);
      if (url && !seen.has(url)) {
        seen.add(url);
        imagenes.push(url);
      }
    }

    // 1. Miniaturas del carrusel (data-zoom-image suele ser la version grande)
    $('img[data-zoom-image]').each((_, el) => {
      addUrl($(el).attr('data-zoom-image'));
      addUrl($(el).attr('src'));
    });

    // 2. Galería principal Tienda Nube
    $('.js-product-gallery img, .js-item-photo img, [data-gallery] img, .product-gallery img').each((_, el) => {
      const $el = $(el);
      addUrl($el.attr('data-zoom-image') || $el.attr('data-src') || $el.attr('src'));
    });

    // 3. Cualquier img de CDN mitiendanube como fallback
    if (imagenes.length === 0) {
      $('img').each((_, el) => {
        const src = $(el).attr('src') || $(el).attr('data-src') || '';
        if (src.includes('mitiendanube.com')) addUrl(src);
      });
    }

    // Descripción del producto
    const descripcion =
      $('.product-description').text().trim() ||
      $('[itemprop="description"]').text().trim() ||
      $('.js-product-description').text().trim() ||
      $('[class*="description"]').first().text().trim() ||
      '';

    return NextResponse.json({
      imagenes: imagenes.slice(0, 8),
      descripcion: descripcion.substring(0, 1500),
    });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
