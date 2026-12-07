"use client";
import { useState, useEffect, useCallback } from "react";

const WHATSAPP = "541165516999";
const POR_PAGINA = 12;

function parsePrecioNum(str) {
  if (!str || str === "Consultar") return null;
  const n = parseInt(str.replace(/[^\d]/g, ""), 10);
  return isNaN(n) ? null : n;
}
function formatPrecio(num) {
  return "$" + num.toLocaleString("es-AR");
}

// ── Modal de detalle del producto ─────────────────────────────
function ProductModal({ producto, onClose, onAgregar }) {
  const [detalles, setDetalles] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [imgActiva, setImgActiva] = useState(0);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    fetch(`/api/producto?url=${encodeURIComponent(producto.url)}`)
      .then(r => r.json())
      .then(data => { setDetalles(data); setCargando(false); })
      .catch(() => setCargando(false));
  }, [producto.url]);

  // Bloquear scroll del body
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Cerrar con Escape
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const imagenes = (detalles?.imagenes?.length > 0)
    ? detalles.imagenes
    : producto.imagen ? [producto.imagen] : [];

  const msg = encodeURIComponent(
    `Hola! Me interesa: ${producto.nombre} (${producto.precio}). ¿Tienen disponibilidad?`
  );

  function handleAgregar() {
    onAgregar(producto);
    setAgregado(true);
    setTimeout(() => { setAgregado(false); onClose(); }, 1200);
  }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
        {/* Modal */}
        <div
          className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Close */}
          <div className="flex justify-end p-4 pb-0">
            <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition p-1 rounded-full hover:bg-slate-100">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-6 p-6 pt-2">
            {/* Galería */}
            <div className="md:w-1/2 shrink-0">
              {/* Imagen principal */}
              <div className="relative h-56 md:h-80 bg-[var(--cb-bg-soft)] rounded-2xl overflow-hidden">
                {cargando ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-[var(--cb-accent)] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : imagenes.length > 0 ? (
                  <img
                    src={imagenes[imgActiva]}
                    alt={producto.nombre}
                    className="absolute inset-0 w-full h-full object-contain p-2"
                    onError={e => { e.currentTarget.style.display = "none"; }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-200">
                    <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>
              {/* Miniaturas */}
              {imagenes.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {imagenes.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setImgActiva(i)}
                      className={`shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition ${
                        imgActiva === i ? "border-[var(--cb-accent)]" : "border-transparent"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover"
                        onError={e => { e.currentTarget.parentElement.style.display = "none"; }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-xs font-medium text-[var(--cb-accent)] uppercase tracking-wider mb-2">
                {producto.categoria}
              </span>
              <h2 className="font-semibold text-slate-900 text-xl leading-snug mb-3">
                {producto.nombre}
              </h2>
              <p className="text-2xl font-bold text-slate-800 mb-4">{producto.precio}</p>

              {detalles?.descripcion && (
                <p className="text-slate-600 text-sm leading-relaxed mb-5 flex-1">
                  {detalles.descripcion}
                </p>
              )}

              {/* Botones */}
              <div className="flex flex-col gap-3 mt-auto">
                <button
                  onClick={handleAgregar}
                  className={`w-full py-3 rounded-full font-medium text-sm transition flex items-center justify-center gap-2 ${
                    agregado
                      ? "bg-green-500 text-white"
                      : "bg-[var(--cb-accent)] text-white hover:opacity-90"
                  }`}
                >
                  {agregado ? (
                    <>✓ Agregado al pedido</>
                  ) : (
                    <>
                      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Agregar al pedido
                    </>
                  )}
                </button>
                <a
                  href={`https://wa.me/${WHATSAPP}?text=${msg}`}
                  target="_blank" rel="noopener noreferrer"
                  className="w-full py-3 rounded-full font-medium text-sm border border-[#e5decf] text-slate-700 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] transition text-center flex items-center justify-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[#25D366]">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Consultar por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Cart Drawer ────────────────────────────────────────────────
function CartDrawer({ carrito, onAdd, onRemove, onClose }) {
  const items = Object.values(carrito);
  const total = items.reduce((s, { producto, cantidad }) => {
    const p = parsePrecioNum(producto.precio);
    return s + (p ? p * cantidad : 0);
  }, 0);

  function enviarPedido() {
    const lineas = items.map(({ producto, cantidad }) => {
      const p = parsePrecioNum(producto.precio);
      const sub = p ? ` = ${formatPrecio(p * cantidad)}` : "";
      return `• ${cantidad}x ${producto.nombre} (${producto.precio} c/u)${sub}`;
    });
    const totalStr = total > 0 ? `\n\n💰 *Total estimado: ${formatPrecio(total)}*` : "";
    const msg =
      `Hola! Me gustaría hacer el siguiente pedido desde la tienda de Casa Botánica:\n\n` +
      `🛍️ *Mi pedido:*\n${lineas.join("\n")}${totalStr}\n\n` +
      `¿Me confirman disponibilidad y formas de pago? ¡Gracias!`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5decf]">
          <div className="flex items-center gap-2">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className="text-[var(--cb-accent)]">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h2 className="font-semibold text-slate-900">Mi pedido</h2>
            {items.length > 0 && (
              <span className="bg-[var(--cb-accent)] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {items.reduce((s, { cantidad }) => s + cantidad, 0)}
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition p-1 rounded-full hover:bg-slate-100">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center mt-16 text-slate-400">
              <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1} className="mx-auto mb-3 text-slate-200">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-sm">Tu pedido está vacío.</p>
            </div>
          ) : (
            items.map(({ producto, cantidad }) => {
              const p = parsePrecioNum(producto.precio);
              return (
                <div key={producto.id} className="flex gap-3 items-start">
                  <div className="w-14 h-14 rounded-xl bg-[var(--cb-bg-soft)] overflow-hidden shrink-0">
                    {producto.imagen && (
                      <img src={producto.imagen} alt={producto.nombre}
                        className="w-full h-full object-cover"
                        onError={e => { e.currentTarget.style.display = "none"; }} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--cb-accent)] font-medium uppercase tracking-wide">{producto.categoria}</p>
                    <p className="text-sm font-semibold text-slate-800 leading-tight mt-0.5">{producto.nombre}</p>
                    <p className="text-sm text-slate-600">{producto.precio}</p>
                    {p && cantidad > 1 && (
                      <p className="text-xs text-slate-400">Sub: {formatPrecio(p * cantidad)}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0 mt-1">
                    <button onClick={() => onRemove(producto.id)}
                      className="w-7 h-7 rounded-full border border-[#e5decf] flex items-center justify-center text-slate-500 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] transition font-medium">−</button>
                    <span className="w-5 text-center text-sm font-semibold">{cantidad}</span>
                    <button onClick={() => onAdd(producto)}
                      className="w-7 h-7 rounded-full border border-[#e5decf] flex items-center justify-center text-slate-500 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] transition font-medium">+</button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#e5decf] px-5 py-5 space-y-3">
            {total > 0 && (
              <div className="flex justify-between font-semibold text-slate-900">
                <span>Total estimado</span>
                <span>{formatPrecio(total)}</span>
              </div>
            )}
            <p className="text-xs text-slate-400 leading-relaxed">
              Los precios son orientativos. Confirmamos disponibilidad y precio final por WhatsApp.
            </p>
            <button onClick={enviarPedido}
              className="w-full bg-[#25D366] text-white py-3 rounded-full font-medium flex items-center justify-center gap-2 hover:opacity-90 transition text-sm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Enviar pedido por WhatsApp
            </button>
          </div>
        )}
      </div>
    </>
  );
}

// ── Product Card ───────────────────────────────────────────────
function ProductCard({ producto, onAgregar, onVerDetalle }) {
  const [agregado, setAgregado] = useState(false);

  function handleAgregar(e) {
    e.stopPropagation();
    onAgregar(producto);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1500);
  }

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#e5decf] shadow-sm hover:shadow-md transition overflow-hidden group cursor-pointer"
      onClick={() => onVerDetalle(producto)}>
      <div className="relative h-52 bg-[var(--cb-bg-soft)] overflow-hidden">
        {producto.imagen ? (
          <img src={producto.imagen} alt={producto.nombre}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={e => { e.currentTarget.style.display = "none"; }} />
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
        <span className="text-base font-bold text-slate-800 mb-3">{producto.precio}</span>
        <div className="flex gap-2">
          <button
            onClick={e => { e.stopPropagation(); onVerDetalle(producto); }}
            className="flex-1 text-center text-xs font-medium text-[var(--cb-accent)] border border-[var(--cb-accent)] px-3 py-2 rounded-full hover:bg-[var(--cb-accent)] hover:text-white transition"
          >Ver</button>
          <button onClick={handleAgregar}
            className={`flex-1 text-xs font-medium px-3 py-2 rounded-full transition ${
              agregado ? "bg-green-500 text-white" : "bg-[var(--cb-accent)] text-white hover:opacity-90"
            }`}
          >{agregado ? "✓ Listo" : "Agregar"}</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────
export default function TiendaClient({ productos, categorias, initialCategoria = "Todos" }) {
  const [catActiva, setCatActiva] = useState(initialCategoria);
  const [pagina, setPagina] = useState(1);
  const [carrito, setCarrito] = useState({});
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [productoModal, setProductoModal] = useState(null);

  const filtrados = catActiva === "Todos" ? productos : productos.filter(p => p.categoria === catActiva);
  const totalPaginas = Math.ceil(filtrados.length / POR_PAGINA);
  const inicio = (pagina - 1) * POR_PAGINA;
  const paginaActual = filtrados.slice(inicio, inicio + POR_PAGINA);
  const totalItems = Object.values(carrito).reduce((s, { cantidad }) => s + cantidad, 0);

  function cambiarCategoria(cat) { setCatActiva(cat); setPagina(1); }

  function agregarAlCarrito(producto) {
    setCarrito(prev => ({
      ...prev,
      [producto.id]: { producto, cantidad: (prev[producto.id]?.cantidad ?? 0) + 1 },
    }));
  }

  function quitarDelCarrito(id) {
    setCarrito(prev => {
      const actual = prev[id];
      if (!actual || actual.cantidad <= 1) {
        const { [id]: _, ...resto } = prev;
        return resto;
      }
      return { ...prev, [id]: { ...actual, cantidad: actual.cantidad - 1 } };
    });
  }

  return (
    <div className="relative">
      {/* Filtros */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-x-visible sm:pb-0 scrollbar-none">
        {["Todos", ...categorias].map(cat => {
          const count = cat === "Todos" ? productos.length : productos.filter(p => p.categoria === cat).length;
          if (cat !== "Todos" && count === 0) return null;
          return (
            <button key={cat} onClick={() => cambiarCategoria(cat)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition ${
                catActiva === cat
                  ? "bg-[var(--cb-accent)] text-white border-[var(--cb-accent)]"
                  : "border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)]"
              }`}>
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {paginaActual.map(p => (
          <ProductCard key={p.id} producto={p}
            onAgregar={agregarAlCarrito}
            onVerDetalle={setProductoModal} />
        ))}
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10 flex-wrap">
          <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1}
            className="px-4 py-2 rounded-full text-sm font-medium border border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] disabled:opacity-30 disabled:cursor-not-allowed transition">
            ← Anterior
          </button>
          {Array.from({ length: totalPaginas }, (_, i) => i + 1)
            .filter(n => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1)
            .reduce((acc, n, i, arr) => {
              if (i > 0 && n - arr[i - 1] > 1) acc.push("…");
              acc.push(n);
              return acc;
            }, [])
            .map((n, i) =>
              n === "…" ? <span key={`e${i}`} className="text-slate-400 px-1">…</span> :
              <button key={n} onClick={() => setPagina(n)}
                className={`w-9 h-9 rounded-full text-sm font-medium transition ${
                  pagina === n ? "bg-[var(--cb-accent)] text-white" : "border border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)]"
                }`}>{n}</button>
            )}
          <button onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}
            className="px-4 py-2 rounded-full text-sm font-medium border border-[#e5decf] text-slate-600 hover:border-[var(--cb-accent)] hover:text-[var(--cb-accent)] disabled:opacity-30 disabled:cursor-not-allowed transition">
            Siguiente →
          </button>
        </div>
      )}
      <p className="text-center text-slate-400 text-sm mt-4">
        Mostrando {inicio + 1}–{Math.min(inicio + POR_PAGINA, filtrados.length)} de {filtrados.length} productos
      </p>

      {/* Botón flotante carrito */}
      {totalItems > 0 && (
        <button onClick={() => setCarritoAbierto(true)}
          className="fixed bottom-6 left-6 bg-[var(--cb-accent)] text-white rounded-full shadow-xl flex items-center gap-2 px-5 py-3 font-medium hover:opacity-90 transition z-30 text-sm">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Mi pedido · {totalItems} {totalItems === 1 ? "item" : "items"}
        </button>
      )}

      {/* Modal de producto */}
      {productoModal && (
        <ProductModal
          producto={productoModal}
          onClose={() => setProductoModal(null)}
          onAgregar={producto => {
            agregarAlCarrito(producto);
            setProductoModal(null);
          }}
        />
      )}

      {/* Cart drawer */}
      {carritoAbierto && (
        <CartDrawer
          carrito={carrito}
          onAdd={agregarAlCarrito}
          onRemove={quitarDelCarrito}
          onClose={() => setCarritoAbierto(false)}
        />
      )}
    </div>
  );
}
