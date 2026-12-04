// src/app/components/Tienda/Tienda.js
// Server Component — catálogo en vivo del proveedor, cacheado 1 hora

import Image from 'next/image';
import { getCatalogo } from '@/app/lib/fetchProveedor';

const WHATSAPP = '541165516999';

function ProductCard({ producto }) {
  const mensaje = encodeURIComponent(
    `Hola! Me interesa: ${producto.nombre} (${producto.precio}). ¿Tienen disponibilidad?`
  );
  const waHref = `https://wa.me/${WHATSAPP}?text=${mensaje}`;

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#e5decf] shadow-sm hover:shadow-md transition overflow-hidden group">
      <div className="relative h-56 bg-[var(--cb-bg-soft)] overflow-hidden">
        {producto.imagen ? (
          <Image
            src={producto.imagen}
            alt={producto.nombre}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300">
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-semibold text-slate-900 text-base mb-2 leading-snug">
          {producto.nombre}
        </h3>
        <div className="flex items-center justify-between mt-auto pt-3 gap-2">
          <span className="text-lg font-bold text-slate-800">{producto.precio}</span>
          <div className="flex gap-2">
            <a
              href={producto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm font-medium text-[var(--cb-accent)] border border-[var(--cb-accent)] px-3 py-2 rounded-full hover:bg-[var(--cb-accent)] hover:text-white transition"
            >
              Ver
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-[var(--cb-accent)] text-white px-4 py-2 rounded-full hover:opacity-90 transition"
            >
              Consultar
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function Tienda() {
  const productos = await getCatalogo();

  return (
    <section id="tienda" className="section bg-[var(--cb-bg)]">
      <div className="container-cb max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="h-subtitle mb-3 text-[var(--cb-accent)]">Tienda</p>
          <h2 className="h-title mb-4 leading-tight">
            Llevate un pedazo de naturaleza a tu espacio.
          </h2>
          <p className="text-slate-700 text-lg leading-relaxed">
            Mobiliario, deco e iluminación para jardines, galerías y terrazas.
            Consultanos por WhatsApp para disponibilidad y asesoramiento.
          </p>
        </div>

        {productos.length === 0 ? (
          <p className="text-slate-500">
            Catálogo no disponible en este momento. Volvé pronto.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productos.map((p) => (
              <ProductCard key={p.id} producto={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
