import { NextResponse } from 'next/server';

function normalizarUrl(str) {
  if (!str || str.startsWith('data:') || str.trim() === '') return '';
  if (str.startsWith('http')) return str;
  if (str.startsWith('//')) return `https:${str}`;
  return '';
}

const esLogo = url =>
  /logo|brand|favicon|icon|empty-placeholder/i.test(url) ||
  /\/logo[^/]*\.(png|jpg|webp|svg)/i.test(url);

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

    const imagenes = [];
    const seen = new Set();

    function addUrl(raw) {
      const url = normalizarUrl(raw);
      if (url && !seen.has(url) && !esLogo(url)) {
        seen.add(url);
        imagenes.push(url);
      }
    }

    // 1. Tema Recife de Tienda Nube: swiper slides con data-src (las fotos reales)
    //    Los thumbs están en .js-swiper-product-thumbs y el main en .js-swiper-product-main
    $('.js-swiper-product-thumbs .swiper-slide img, .js-swiper-product-main .swiper-slide img').each((_, el) => {
      const $el = $(el);
      addUrl($el.attr('data-src') || $el.attr('data-zoom-image') || $el.attr('src'));
    });

    // 2. Cualquier swiper slide de producto con data-src
    if (imagenes.length === 0) {
      $('.swiper-slide img[data-src], .swiper-slide img[data-zoom-image]').each((_, el) => {
        const $el = $(el);
        addUrl($el.attr('data-src') || $el.attr('data-zoom-image'));
      });
    }

    // 3. data-zoom-image en cualquier elemento (tema anterior de TN)
    if (imagenes.length === 0) {
      $('[data-zoom-image]').each((_, el) => {
        addUrl($(el).attr('data-zoom-image'));
        addUrl($(el).attr('data-src') || $(el).attr('src'));
      });
    }

    // 4. JSON-LD schema.org Product
    if (imagenes.length === 0) {
      $('script[type="application/ld+json"]').each((_, el) => {
        try {
          const data = JSON.parse($(el).html());
          const items = Array.isArray(data) ? data : [data];
          items.forEach(item => {
            if (item['@type'] === 'Product') {
              const imgs = Array.isArray(item.image) ? item.image : item.image ? [item.image] : [];
              imgs.forEach(img => { if (typeof img === 'string') addUrl(img); });
            }
          });
        } catch {}
      });
    }

    // 5. Fallback: cualquier img de /products/ en el CDN, fuera de header/footer
    if (imagenes.length === 0) {
      $('img').each((_, el) => {
        const $el = $(el);
        const src = $el.attr('data-src') || $el.attr('data-zoom-image') || $el.attr('src') || '';
        if (src.includes('/products/') && src.includes('mitiendanube')) {
          const enCromatica = $el.closest('header, nav, .header, .navbar, footer, .footer, .logo').length > 0;
          if (!enCromatica) addUrl(src);
        }
      });
    }

    // Descripción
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
