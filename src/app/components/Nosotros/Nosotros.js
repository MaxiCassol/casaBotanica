export default function Nosotros() {
  return (
    <section id="nosotros" className="section">
      <div className="container-cb">
        <p className="h-subtitle mb-3">Quiénes somos</p>
        <h2 className="h-title mb-6 max-w-3xl">
          Más que jardines: escenarios para la vida.
        </h2>
        <p className="mb-12 text-slate-700 leading-relaxed max-w-2xl">
          En Casa Botánica no solo diseñamos jardines:{" "}
          <strong>creamos lugares para habitar la calma.</strong> Espacios
          donde el ruido baja, el tiempo se afloja y la naturaleza vuelve a
          tener voz.
        </p>

        <div className="grid gap-8 md:gap-12 md:grid-cols-2">
          {/* Columna izquierda */}
          <div className="space-y-5 text-slate-700 leading-relaxed">
            <div>
              <p className="h-subtitle mb-2">Lo que creemos</p>
              <p>
                <strong>Creemos que un jardín bien pensado es una extensión del alma de la casa.</strong>{" "}
                Por eso no hablamos solo de metros cuadrados, hablamos de texturas, luz, sonidos y momentos.
              </p>
            </div>
            <ul className="space-y-3">
              <li><span className="font-semibold">Texturas que invitan a tocar:</span>{" "}hojas, piedras, maderas, pastos que se mueven con el viento.</li>
              <li><span className="font-semibold">Luz que abraza:</span>{" "}atardeceres reflejados en el lago, caminos suaves, árboles que se encienden de noche.</li>
              <li><span className="font-semibold">Silencios que curan:</span>{" "}el sonido del agua, el roce de las plantas, el espacio para respirar profundo.</li>
            </ul>
          </div>

          {/* Columna derecha */}
          <div className="space-y-5 text-slate-700 leading-relaxed">
            <div>
              <p className="h-subtitle mb-2">Cómo trabajamos</p>
              <p>
                <strong>Diseñamos jardines para vivirlos, no solo para mirarlos.</strong>{" "}
                Nos gusta pensar en el mate de la mañana con el sol entrando por la galería,
                en los chicos corriendo descalzos sobre el césped, en una mesa larga con amigos.
              </p>
              <p className="mt-3">
                Cuidamos cada detalle: la elección de cada especie, el movimiento de las copas
                con el viento del río, la combinación de colores a lo largo del año.
              </p>
            </div>
          </div>
        </div>

        {/* Cierre — ancho completo debajo del grid */}
        <div className="mt-10 border-l-4 border-[#65a475] pl-5 py-3 bg-white/60 rounded-r-2xl max-w-2xl">
          <p className="text-slate-800 leading-relaxed">
            Casa Botánica nace de un deseo simple:{" "}
            <strong>que cada vez que abras la puerta hacia el jardín, sientas que entrás a tu propio refugio.</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
