import Image from "next/image";

const proyectos = [
  {
    img: "/proyectos/jardin-mediterraneo.jpg",
    alt: "Jardín Mediterráneo",
    nombre: "Jardín Mediterráneo",
    zona: "Nordelta, Buenos Aires",
    desc: "Un jardín que convive con la arquitectura en piedra, mezclando vegetación tropical con especies mediterráneas.",
    tags: ["Diseño integral", "Césped natural", "Riego automático", "Iluminación"],
  },
  {
    img: "/proyectos/terraza-urbana.jpg",
    alt: "Terraza urbana verde",
    nombre: "Terraza Urbana Verde",
    zona: "Palermo, CABA",
    desc: "Una terraza pensada como refugio natural en plena ciudad, con maceteros a medida y bajo mantenimiento.",
    tags: ["Botánica curada", "Riego por goteo", "Iluminación cálida", "Deco exterior"],
  },
  {
    img: "/proyectos/balcon-tropical.avif",
    alt: "Balcón tropical compacto",
    nombre: "Balcón Tropical Compacto",
    zona: "Belgrano, CABA",
    desc: "Un espacio pequeño transformado en un oasis frondoso que acompaña la vida diaria sin saturar.",
    tags: ["Curaduría botánica", "Contenedores a medida", "Micro-riego", "Luz puntual"],
  },
  {
    img: "/proyectos/patio-corporativo.webp",
    alt: "Patio corporativo",
    nombre: "Patio Corporativo",
    zona: "Zona Norte, GBA",
    desc: "Un patio interno renovado para brindar bienestar al equipo y mejorar el entorno laboral.",
    tags: ["Diseño funcional", "Plantas resistentes", "Iluminación técnica", "Mobiliario exterior"],
  },
];

export default function ProjectsSection() {
  return (
    <section id="proyectos" className="section bg-[--cb-bg-soft] border-y border-white/5">
      <div className="container-cb">
        <p className="h-subtitle mb-3 text-[--cb-accent]">Proyectos</p>
        <h2 className="h-title mb-4 max-w-3xl">
          Proyectos que transforman espacios en naturaleza viva
        </h2>
        <p className="max-w-2xl text-slate-700 mb-10 text-base leading-relaxed">
          Cada proyecto es una forma distinta de habitar lo verde. Jardines,
          terrazas, balcones, patios u oficinas: diseñamos paisajes que se
          integran con la arquitectura y elevan la experiencia de cada espacio.
        </p>

        {/* Scroll horizontal en mobile, grid en desktop */}
        <div className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible sm:pb-0">
          {proyectos.map((p) => (
            <article
              key={p.nombre}
              className="rounded-2xl overflow-hidden shadow-sm border border-[#e5decf] bg-white flex flex-col shrink-0 w-72 snap-start sm:w-auto"
            >
              <Image
                src={p.img}
                alt={p.alt}
                width={600}
                height={400}
                className="h-44 w-full object-cover"
              />
              <div className="p-4 flex flex-col gap-2 flex-1">
                <h3 className="font-semibold text-base text-slate-900">{p.nombre}</h3>
                <p className="text-xs tracking-wide uppercase text-slate-500">{p.zona}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{p.desc}</p>
                <ul className="flex flex-wrap gap-1.5 mt-auto pt-2">
                  {p.tags.map(t => (
                    <li key={t} className="px-2.5 py-1 text-xs bg-[#eef2ec] text-[#4c5c4c] rounded-full">{t}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Indicador de scroll en mobile */}
        <p className="text-center text-xs text-slate-400 mt-3 sm:hidden">← deslizá para ver más →</p>

        <div className="mt-10 text-center">
          <a
            href="https://wa.me/5491165516999?text=Hola! Me gustaría consultar sobre diseño de jardines."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full border border-[var(--cb-accent)] px-6 py-3 text-sm font-medium text-slate-800 hover:bg-[var(--cb-accent)] hover:text-white transition-colors"
          >
            Quiero transformar mi espacio
          </a>
        </div>
      </div>
    </section>
  );
}
