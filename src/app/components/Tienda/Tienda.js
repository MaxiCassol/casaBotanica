"use client";
import Image from "next/image";

const WHATSAPP = "541165516999";

const productos = [
  {
    id: 1,
    nombre: "Combo Galería Verde",
    descripcion: "3 macetones con plantas tropicales seleccionadas + macetas de cerámica artesanal.",
    precio: "$85.000",
    categoria: "Combo",
    imagen: "/tienda/combo-galeria.svg",
  },
  {
    id: 2,
    nombre: "Combo Terraza Zen",
    descripcion: "Bambu, piedras decorativas, fuente pequeña y macetas minimalistas.",
    precio: "$120.000",
    categoria: "Combo",
    imagen: "/tienda/combo-terraza.svg",
  },
  {
    id: 3,
    nombre: "Macetón Barro Artesanal",
    descripcion: "Macetón de barro cocido, 40cm de diámetro. Ideal para exterior.",
    precio: "$28.000",
    categoria: "Maceta",
    imagen: "/tienda/maceton-barro.svg",
  },
  {
    id: 4,
    nombre: "Kit Iluminación LED",
    descripcion: "Sistema de focos y estacas LED para jardín, luz cálida, apto intemperie.",
    precio: "$45.000",
    categoria: "Luces",
    imagen: "/tienda/luces-led-jardin.svg",
  },
  {
    id: 5,
    nombre: "Limpieza de Canteros",
    descripcion: "Poda, desmalezado y reordenamiento de canteros descuidados. Dejamos todo prolijo.",
    precio: "Consultar",
    categoria: "Servicio",
    imagen: "/tienda/canteros-arreglados.svg",
  },
  {
    id: 6,
    nombre: "Combo Balcón Tropical",
    descripcion: "Plantas tropicales + macetas colgantes para balcones pequeños.",
    precio: "$55.000",
    categoria: "Combo",
    imagen: "/tienda/combo-galeria.svg",
  },
];

function ProductCard({ producto }) {
  const mensaje = encodeURIComponent(
    `Hola! Me interesa: ${producto.nombre}${producto.precio !== "Consultar" ? ` (${producto.precio})` : ""}. Tienen disponibilidad?`
  );
  const href = `https://wa.me/${WHATSAPP}?text=${mensaje}`;

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-[#e5decf] shadow-sm hover:shadow-md transition overflow-hidden">
      {/* Imagen */}
      <div className="relative h-48 bg-[var(--cb-bg-soft)] overflow-hidden">
        <Image
          src={producto.imagen}
          alt={producto.nombre}
          fill
          className="object-cover"
        />
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-5">
        <span className="text-xs font-medium text-[var(--cb-accent)] uppercase tracking-wider mb-1">
          {producto.categoria}
        </span>
        <h3 className="font-semibold text-slate-900 text-base mb-1">{producto.nombre}</h3>
        <p className="text-slate-500 text-sm leading-relaxed flex-1">{producto.descripcion}</p>

        <div className="flex items-center justify-between mt-4">
          <span className="text-lg font-bold text-slate-800">{producto.precio}</span>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium bg-[var(--cb-accent)] text-white px-4 py-2 rounded-full hover:bg-[var(--cb-accent-soft)] transition"
          >
            Consultar
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Tienda() {
  return (
    <section id="tienda" className="section bg-[var(--cb-bg)]">
      <div className="container-cb max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="h-subtitle mb-3 text-[var(--cb-accent)]">Tienda</p>
          <h2 className="h-title mb-4 leading-tight">
            Llevate un pedazo de naturaleza a tu espacio.
          </h2>
          <p className="text-slate-700 text-lg leading-relaxed">
            Combos armados, macetas artesanales y deco exterior seleccionada.
            Consultanos por WhatsApp y coordinamos la entrega.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {productos.map((p) => (
            <ProductCard key={p.id} producto={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
