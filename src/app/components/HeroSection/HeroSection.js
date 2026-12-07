import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden min-h-[88vh] flex items-center">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/hero-lago.jpg"
          alt="Jardín frente al lago diseñado por Casa Botánica"
          fill
          priority
          className="object-cover object-center"
        />
        {/* Mobile: overlay más opaco para legibilidad */}
        <div className="absolute inset-0 bg-[rgba(247,243,235,0.88)] md:bg-gradient-to-r md:from-[rgba(247,243,235,0.97)] md:via-[rgba(247,243,235,0.85)] md:to-[rgba(247,243,235,0.3)]" />
      </div>

      <div className="container-cb py-20 md:py-32 lg:py-36 w-full">
        <p className="h-subtitle mb-4 font-semibold text-[var(--cb-accent)]">
          Nordelta · Buenos Aires
        </p>

        <h1 className="h-title max-w-3xl text-slate-900 mb-4">
          Diseñando espacios para vivirlos
        </h1>

        <p className="max-w-xl text-slate-700 text-base md:text-lg mb-8 leading-relaxed">
          Construimos refugios naturales en jardines, terrazas, balcones u oficinas,
          con una selección botánica curada, además de césped, riego, iluminación
          y deco pensados para realzar cada espacio.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="#proyectos"
            className="inline-flex items-center justify-center rounded-full bg-[var(--cb-accent)] px-6 py-3 text-sm font-medium text-white hover:opacity-90 transition-colors"
          >
            Ver proyectos
          </a>
          <a
            href="https://wa.me/5491165516999"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full border border-[var(--cb-accent)] bg-white/70 px-6 py-3 text-sm font-medium text-slate-800 hover:bg-white transition-colors"
          >
            Consultar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
