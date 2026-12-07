"use client";
import { useState } from "react";

const POR_CAT = 4;
const WHATSAPP = "541165516999";

function IcoImagen() {
  return (
    <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function ProductCard({ producto }) {
  const msg = encodeURIComponent(
    `Hola! Me interesa: ${producto.nombre} (${producto.precio}). ¿Tienen disponibilidad?`
  );
  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#e5decf] shadow-sm hover:shadow-md transition overflow-hidden group">
      <div className="relative h-52 bg-[var(--cb-bg-soft)] overflow-hidden">
        {producto.imagen ? (
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={e => { e.currentTarget.style.display = "none"; }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-200">
            <IcoImagen />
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
          <a
            href={`https://wa.me/${WHATSAPP}?text=${msg}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center text-xs font-medium bg-[var(--cb-accent)] text-white px-3 py-1.5 rounded-full hover:opacity-90 transition"
          >
            Consultar
          </a>
        </div>
      </div>
    </div>
  );
}

export default function TiendaPreview({ productos, categorias }) {
  const [catActiva, setCatActiva] = useState("Todos");

  const filtrados = catActiva === "Todos"
    ? productos
    : productos.filter(p => p.categoria === catActiva);

  const muestra = filtrados.slice(0, POR_CAT);

  const urlTienda = catActiva === "Todos"
    ? "/tienda"
    : `/tienda?categoria=${encodeURIComponent(catActiva)}`;

  return (
    <>
      {/* Filtros */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-x-visible sm:pb-0 scrollbar-none">
        {["Todos", ...categorias].map(cat => {
          const count = cat === "Todos"
            ? productos.length
            : productos.filter(p => p.categoria === cat).length;
          if (cat !== "Todos" && count === 0) return null;
          return (
            <button
              key={cat}
              onClick={() => setCatActiva(cat)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition ${
                catActiva === cat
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
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {muestra.map(p => <ProductCard key={p.id} producto={p} />)}
      </div>

      {/* CTA */}
      <div className="mt-10 text-center">
        <a
          href={urlTienda}
          className="inline-flex items-center gap-2 bg-[var(--cb-accent)] text-white px-8 py-3.5 rounded-full font-medium text-sm hover:opacity-90 transition shadow-sm"
        >
          Ver los {filtrados.length} productos
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </a>
      </div>
    </>
  );
}
