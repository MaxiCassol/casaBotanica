// Server Component — obtiene catálogo + categorías, pasa al cliente
import { getCatalogo, CATEGORIAS } from '@/app/lib/fetchProveedor';
import TiendaClient from './TiendaClient';

export default async function Tienda() {
  const productos = await getCatalogo();
  const categorias = CATEGORIAS.map(c => c.label);

  return (
    <section id="tienda" className="section bg-[var(--cb-bg)]">
      <div className="container-cb max-w-7xl">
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
          <TiendaClient productos={productos} categorias={categorias} />
        )}
      </div>
    </section>
  );
}
