"use client";


import { useState } from "react";

const WHATSAPP = "541165516999";
const POR_PAGINA = 12;

function ProductCard({ producto }) {
  const mensaje = encodeURIComponent(
    `Hola! Me interesa: ${producto.nombre} (${producto.precio}). ¿Tienen disponibilidad?`
  );
  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#e5decf] shadow-sm hover:shadow-md transition overflow-hidden group">
      <div className="relative h-52 bg-[var(--cb-bg-soft)] overflow-hidden">
        {producto.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={e => { e.currentTarget.style.display='none'; }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-200">
            <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4">
        <span className="text-xs font-medium text-[var(--cb-accent)] uppercase tracking-wider mb-1">
          {producto.categoria}
        </span>
        <h3 className="font-semibold text-slate-900 text-sm mb-2 leading-snug flex-1">
          {producto.nombre}
        </h3>
        <div className="flex items-center justify-between mt-2 gap-2">
          <span className="text-base font-bold text-slate-800">{producto.precio}</span>
          <div className="flex gap-1.5">
            <a
              href={producto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-xs font-medium text-[var(--cb-accent)] border border-[var(--cb-accent)] px-2.5 py-1.5 rounded-full hover:bg-[var(--cb-accent)] hover:text-white transition"
            >
              Ver
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}?text=${mensaje}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-xs font-medium bg-[var(--cb-accent)] text-white px-3 py-1.5 rounded-full hover:opacity-90 transition"
            >
              Consultar
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TiendaClient({ productos, categorias }) {
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [pagina, setPagina] = useState(1);

  const filtrados =
    categoriaActiva === "Todos"
      ? productos
      : productos.filter(p => p.categoria === categoriaActiva);

  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA);
  const inicio = (pagina - 1) * POR_PAGINA;
  const paginaActual = filtrados.slice(inicio, inicio + POR_PAGINA);

  function cambiarCategoria(cat) {
    setCategoriaActiva(cat);
    setPagina(1);
  }

  return (
    <>
      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => cambiarCategoria("Todos")}
          className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
            categoriaActiva === "Todos"
              ? "bg-[var(--cb-accent)] text-white border-[var(--cb-accent)]"
              : "border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)]"
          }`}
        >
          Todos ({productos.length})
        </button>
        {categorias.map(cat => {
          const count = productos.filter(p => p.categoria === cat).length;
          if (count === 0) return null;
          return (
            <button
              key={cat}
              onClick={() => cambiarCategoria(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                categoriaActiva === cat
                  ? "bg-[var(--cb-accent)] text-white border-[var(--cb-accent)]"
                  : "border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)]"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {paginaActual.map(p => (
          <ProductCard key={p.id} producto={p} />
        ))}
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button
            onClick={() => setPagina(p => Math.max(1, p - 1))}
            disabled={pagina === 1}
            className="px-4 py-2 rounded-full text-sm font-medium border border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            ← Anterior
          </button>

          {Array.from({ length: totalPaginas }, (_, i) => i + 1)
            .filter(n => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 2)
            .reduce((acc, n, i, arr) => {
              if (i > 0 && n - arr[i - 1] > 1) acc.push("...");
              acc.push(n);
              return acc;
            }, [])
            .map((n, i) =>
              n === "..." ? (
                <span key={`ellipsis-${i}`} className="text-slate-400 px-1">…</span>
              ) : (
                <button
                  key={n}
                  onClick={() => setPagina(n)}
                  className={`w-9 h-9 rounded-full text-sm font-medium transition ${
                    pagina === n
                      ? "bg-[var(--cb-accent)] text-white"
                      : "border border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)]"
                  }`}
                >
                  {n}
                </button>
              )
            )}

          <button
            onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
            disabled={pagina === totalPaginas}
            className="px-4 py-2 rounded-full text-sm font-medium border border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            Siguiente →
          </button>
        </div>
      )}

      {/* Contador */}
      <p className="text-center text-slate-400 text-sm mt-4">
        Mostrando {inicio + 1}–{Math.min(inicio + POR_PAGINA, filtrados.length)} de {filtrados.length} productos
      </p>
    </>
  );
}
