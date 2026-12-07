import { getCatalogo, CATEGORIAS } from '../lib/fetchProveedor';
import TiendaClient from '../components/Tienda/TiendaClient';

export const metadata = {
  title: 'Tienda — Casa Botánica',
  description: 'Mobiliario, deco e iluminación para jardines, galerías y terrazas.',
};

export default async function TiendaPage({ searchParams }) {
  const productos = await getCatalogo();
  const categorias = CATEGORIAS.map(c => c.label);
  const params = await searchParams;
  const initialCategoria = params?.categoria || "Todos";

  return (
    <main className="pt-24 pb-20 min-h-screen bg-[var(--cb-bg)]">
      <div className="container-cb max-w-7xl">
        {/* Header */}
        <div className="mb-10">
          <a
            href="/#tienda"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[var(--cb-accent)] transition mb-6"
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </a>
          <p className="h-subtitle mb-3 text-[var(--cb-accent)]">Tienda</p>
          <h1 className="h-title mb-4 leading-tight">
            Llevate un pedazo de naturaleza a tu espacio.
          </h1>
          <p className="text-slate-700 text-lg leading-relaxed max-w-2xl">
            Mobiliario, deco e iluminación para jardines, galerías y terrazas.
            Sumá lo que te gusta al pedido y lo coordinamos por WhatsApp.
          </p>
        </div>

        {/* Catálogo */}
        {productos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500 text-lg">Catálogo no disponible en este momento.</p>
            <p className="text-slate-400 text-sm mt-2">Volvé pronto o consultanos por WhatsApp.</p>
            <a
              href="https://wa.me/541165516999"
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-6 bg-[#25D366] text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition"
            >
              Consultar por WhatsApp
            </a>
          </div>
        ) : (
          <TiendaClient
            productos={productos}
            categorias={categorias}
            initialCategoria={initialCategoria}
          />
        )}
      </div>
    </main>
  );
}
