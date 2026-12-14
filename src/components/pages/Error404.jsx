import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Compass, Home } from "lucide-react";
import { consultarRutaInexistente } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";

/**
 * Página 404. Si no recibe un error ya resuelto, le pide al backend su respuesta 404
 * para mostrar el código y la solución que define la API.
 */
const Error404 = ({ errorBackend = null }) => {
  const { pathname } = useLocation();
  const [info404, setInfo404] = useState(errorBackend);

  useEffect(() => {
    if (errorBackend) {
      setInfo404(errorBackend);
      return undefined;
    }

    let activo = true;
    consultarRutaInexistente(pathname).catch((error) => {
      if (activo) setInfo404(extraerErrorHttp(error));
    });
    return () => {
      activo = false;
    };
  }, [errorBackend, pathname]);

  // Sin conexión con el backend (código 0) se muestra igual como un 404 de la página
  const codigo = info404?.codigo > 0 ? info404.codigo : 404;
  const respuestaServidor = info404?.codigo === 404 ? info404 : null;

  return (
    <section className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-14 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-emerald-deep/10 text-emerald-deep flex items-center justify-center mx-auto mb-6">
          <Compass className="w-8 h-8" />
        </div>

        <span className="inline-block font-mono text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-amber-50 text-gold border border-amber-200 mb-4">
          Código HTTP {codigo} — Not Found
        </span>

        <h1 className="font-display text-4xl sm:text-5xl font-bold text-obsidian mb-4">
          Página no encontrada
        </h1>

        <p className="text-stone-600 text-base mb-2 max-w-xl mx-auto">
          La dirección <code className="font-mono text-sm bg-stone-100 px-1.5 py-0.5 rounded break-all">{pathname}</code>{" "}
          no existe en Rolling Grand Hotel.
        </p>

        {respuestaServidor && (
          <p className="text-xs text-stone-500 mb-4 max-w-xl mx-auto">
            Respuesta del servidor: {respuestaServidor.titulo}
          </p>
        )}

        <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-sm text-stone-700 max-w-xl mx-auto mt-4 mb-8">
          <strong className="text-emerald-deep">¿Qué podés hacer?</strong>{" "}
          {respuestaServidor?.solucion ||
            "Verificá que la dirección esté bien escrita o volvé al inicio para explorar las habitaciones disponibles."}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-emerald-deep hover:bg-[#142c28] text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            <Home className="w-4 h-4" />
            Volver al Inicio
          </Link>
          <Link
            to="/habitaciones"
            className="inline-flex items-center gap-2 border border-stone-300 text-stone-800 hover:bg-stone-100 font-medium px-6 py-3 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Ver Catálogo de Habitaciones
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Error404;
