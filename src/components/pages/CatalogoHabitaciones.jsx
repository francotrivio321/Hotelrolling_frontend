import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpDown, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { listarHabitaciones } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { hoyISO, TIPOS_HABITACION } from "../../helpers/validaciones";
import CardHabitacion from "./habitacion/CardHabitacion";
import Spinner from "../common/Spinner";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const POR_PAGINA = 6;
// El backend devuelve hasta 50 habitaciones por consulta: alcanza para ordenar todo el catálogo por precio.
const LIMITE_CONSULTA = 50;

const ORDENES = [
  { valor: "recomendado", texto: "Recomendado (por número)" },
  { valor: "precio-asc", texto: "Precio: menor a mayor" },
  { valor: "precio-desc", texto: "Precio: mayor a menor" },
];

const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;

// Lee los filtros de la URL (también llegan desde el buscador de Inicio) y descarta valores inválidos.
const leerFiltros = (params) => {
  const tipo = params.get("tipo");
  const orden = params.get("orden");
  const fechaEntrada = params.get("fechaEntrada") || "";
  const fechaSalida = params.get("fechaSalida") || "";
  return {
    termino: (params.get("termino") || "").slice(0, 80),
    tipo: TIPOS_HABITACION.includes(tipo) ? tipo : "Todas",
    fechaEntrada: REGEX_FECHA.test(fechaEntrada) ? fechaEntrada : "",
    fechaSalida: REGEX_FECHA.test(fechaSalida) ? fechaSalida : "",
    orden: ORDENES.some((o) => o.valor === orden) ? orden : "recomendado",
  };
};

// Devuelve un error con el mismo formato que extraerErrorHttp si el rango de fechas no sirve.
const validarRango = ({ fechaEntrada, fechaSalida }) => {
  if (!fechaEntrada && !fechaSalida) return null;
  if (!fechaEntrada || !fechaSalida) {
    return {
      codigo: 400,
      titulo: "Rango de fechas incompleto",
      mensaje: "Para buscar por fechas hacen falta el check-in y el check-out.",
      solucion: "Completá las dos fechas o limpiá los filtros para ver todo el catálogo.",
      detalles: [],
    };
  }
  if (fechaSalida <= fechaEntrada) {
    return {
      codigo: 400,
      titulo: "Rango de fechas inválido",
      mensaje: "El check-out tiene que ser posterior al check-in.",
      solucion: "Elegí una fecha de salida al menos un día después de la entrada.",
      detalles: [],
    };
  }
  return null;
};

const ordenarHabitaciones = (lista, orden) => {
  const copia = [...lista];
  if (orden === "precio-asc") copia.sort((a, b) => a.precio - b.precio || a.numero - b.numero);
  else if (orden === "precio-desc") copia.sort((a, b) => b.precio - a.precio || a.numero - b.numero);
  else copia.sort((a, b) => a.numero - b.numero);
  return copia;
};

const claseCampo =
  "w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-deep";

const CatalogoHabitaciones = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filtros = useMemo(() => leerFiltros(searchParams), [searchParams]);
  const errorRango = useMemo(() => validarRango(filtros), [filtros]);

  // Valores del formulario; se aplican a la URL al tocar "Buscar"
  const [formulario, setFormulario] = useState(filtros);
  const [errorFormulario, setErrorFormulario] = useState(null);
  const [pagina, setPagina] = useState(1);

  const [habitaciones, setHabitaciones] = useState([]);
  const [cantidadTotal, setCantidadTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [errorHttp, setErrorHttp] = useState(null);

  // Si la URL cambia (por ejemplo, desde Inicio o con atrás/adelante), el formulario la acompaña.
  useEffect(() => {
    setFormulario(filtros);
    setErrorFormulario(null);
    setPagina(1);
  }, [filtros]);

  // Consulta al backend cada vez que cambian los filtros de búsqueda (el orden no vuelve a consultar).
  const { termino, tipo, fechaEntrada, fechaSalida } = filtros;
  useEffect(() => {
    let vigente = true;
    const parametros = { pagina: 1, limite: LIMITE_CONSULTA };
    if (termino.trim()) parametros.termino = termino.trim();
    if (tipo !== "Todas") parametros.tipo = tipo;
    // Con un rango incompleto o invertido se muestra el aviso y se lista sin filtrar por fechas.
    if (fechaEntrada && fechaSalida && fechaSalida > fechaEntrada) {
      parametros.fechaEntrada = fechaEntrada;
      parametros.fechaSalida = fechaSalida;
    }

    const cargar = async () => {
      try {
        setCargando(true);
        setErrorHttp(null);
        const { data } = await listarHabitaciones(parametros);
        if (!vigente) return;
        setHabitaciones(Array.isArray(data?.habitaciones) ? data.habitaciones : []);
        setCantidadTotal(Number(data?.cantidadHabitaciones) || 0);
      } catch (error) {
        if (!vigente) return;
        setErrorHttp(extraerErrorHttp(error));
        setHabitaciones([]);
        setCantidadTotal(0);
      } finally {
        if (vigente) setCargando(false);
      }
    };
    cargar();

    return () => {
      vigente = false;
    };
  }, [termino, tipo, fechaEntrada, fechaSalida]);

  const ordenadas = useMemo(
    () => ordenarHabitaciones(habitaciones, filtros.orden),
    [habitaciones, filtros.orden]
  );
  const totalPaginas = Math.max(1, Math.ceil(ordenadas.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = ordenadas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);
  const buscaPorFechas = Boolean(fechaEntrada && fechaSalida && !errorRango);

  const actualizarUrl = (valores) => {
    const params = new URLSearchParams();
    if (valores.termino.trim()) params.set("termino", valores.termino.trim());
    if (valores.tipo !== "Todas") params.set("tipo", valores.tipo);
    if (valores.fechaEntrada) params.set("fechaEntrada", valores.fechaEntrada);
    if (valores.fechaSalida) params.set("fechaSalida", valores.fechaSalida);
    if (valores.orden !== "recomendado") params.set("orden", valores.orden);
    setSearchParams(params);
  };

  const cambiarCampo = (campo) => (evento) =>
    setFormulario((previo) => ({ ...previo, [campo]: evento.target.value }));

  const aplicarFiltros = (evento) => {
    evento.preventDefault();
    const error = validarRango(formulario);
    setErrorFormulario(error);
    if (error) return;
    actualizarUrl(formulario);
  };

  // Categoría y orden se aplican apenas se eligen, junto con lo que ya esté escrito en el formulario
  // (si el rango de fechas escrito no es válido, se mantienen las fechas de la búsqueda actual).
  const aplicarAlInstante = (campo) => (evento) => {
    const valor = evento.target.value;
    const base = validarRango(formulario) ? filtros : formulario;
    setErrorFormulario(null);
    actualizarUrl({ ...base, [campo]: valor });
  };

  const limpiarFiltros = () => {
    setErrorFormulario(null);
    setSearchParams({});
  };

  const cambiarPagina = (nueva) => {
    setPagina(nueva);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const alerta = errorFormulario || errorRango || errorHttp;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-2">
          Alojamiento Boutique
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-obsidian mb-2">
          Catálogo de Habitaciones
        </h1>
        <p className="text-stone-600 text-sm sm:text-base max-w-2xl">
          Explorá nuestras habitaciones y filtrá por categoría o por fechas para ver solo las que
          están libres en tu estadía.
        </p>
      </div>

      {/* Filtros */}
      <form
        onSubmit={aplicarFiltros}
        noValidate
        className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm mb-8 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-deep">
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span>Filtrar habitaciones</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div className="lg:col-span-2">
            <label htmlFor="filtro-termino" className="block text-xs font-medium text-stone-600 mb-1">
              Buscar por nombre o número
            </label>
            <input
              id="filtro-termino"
              type="search"
              maxLength={80}
              value={formulario.termino}
              onChange={cambiarCampo("termino")}
              placeholder="Ej: Suite, Deluxe, 305..."
              className={claseCampo}
            />
          </div>
          <div>
            <label htmlFor="filtro-tipo" className="block text-xs font-medium text-stone-600 mb-1">
              Categoría
            </label>
            <select
              id="filtro-tipo"
              value={formulario.tipo}
              onChange={aplicarAlInstante("tipo")}
              className={claseCampo}
            >
              <option value="Todas">Todas</option>
              {TIPOS_HABITACION.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filtro-entrada" className="block text-xs font-medium text-stone-600 mb-1">
              Check-in
            </label>
            <input
              id="filtro-entrada"
              type="date"
              min={hoyISO()}
              value={formulario.fechaEntrada}
              onChange={cambiarCampo("fechaEntrada")}
              className={claseCampo}
            />
          </div>
          <div>
            <label htmlFor="filtro-salida" className="block text-xs font-medium text-stone-600 mb-1">
              Check-out
            </label>
            <input
              id="filtro-salida"
              type="date"
              min={formulario.fechaEntrada || hoyISO()}
              value={formulario.fechaSalida}
              onChange={cambiarCampo("fechaSalida")}
              className={claseCampo}
            />
          </div>
          <div>
            <label htmlFor="filtro-orden" className="block text-xs font-medium text-stone-600 mb-1">
              Ordenar por
            </label>
            <select
              id="filtro-orden"
              value={formulario.orden}
              onChange={aplicarAlInstante("orden")}
              className={claseCampo}
            >
              {ORDENES.map((orden) => (
                <option key={orden.valor} value={orden.valor}>
                  {orden.texto}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <p className="text-xs text-stone-500" aria-live="polite">
            {cargando
              ? "Buscando habitaciones..."
              : `${ordenadas.length} ${ordenadas.length === 1 ? "habitación encontrada" : "habitaciones encontradas"}${
                  buscaPorFechas ? " y libres en esas fechas" : ""
                }`}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 px-4 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Limpiar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-sm font-semibold bg-emerald-deep hover:bg-obsidian text-white px-5 py-2 rounded-xl cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" /> Buscar
            </button>
          </div>
        </div>
      </form>

      {alerta && (
        <div className="mb-6">
          <AlertaErrorHttp error={alerta} />
        </div>
      )}

      {cantidadTotal > habitaciones.length && !cargando && (
        <p className="mb-6 text-xs text-stone-500">
          Se muestran las primeras {habitaciones.length} de {cantidadTotal} habitaciones. Usá los
          filtros para acotar la búsqueda.
        </p>
      )}

      {cargando ? (
        <Spinner texto="Consultando disponibilidad de habitaciones..." />
      ) : errorHttp ? null : visibles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
          <h2 className="font-display text-xl font-bold text-obsidian mb-2">
            No encontramos habitaciones con esos criterios
          </h2>
          <p className="text-sm text-stone-600 mb-5">
            Probá con otras fechas o con otra categoría de habitación.
          </p>
          <button
            type="button"
            onClick={limpiarFiltros}
            className="bg-emerald-deep hover:bg-obsidian text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Ver todas las habitaciones
          </button>
        </div>
      ) : (
        <>
          {filtros.orden !== "recomendado" && (
            <p className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
              {ORDENES.find((o) => o.valor === filtros.orden)?.texto}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibles.map((habitacion) => (
              <CardHabitacion key={habitacion._id} habitacion={habitacion} />
            ))}
          </div>

          {totalPaginas > 1 && (
            <nav aria-label="Paginación de habitaciones" className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={paginaActual <= 1}
                onClick={() => cambiarPagina(paginaActual - 1)}
                className="px-4 py-2 text-sm font-medium rounded-xl border border-stone-300 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-100 cursor-pointer"
              >
                Anterior
              </button>
              <span className="px-4 py-2 text-sm font-semibold text-stone-700">
                Página {paginaActual} de {totalPaginas}
              </span>
              <button
                type="button"
                disabled={paginaActual >= totalPaginas}
                onClick={() => cambiarPagina(paginaActual + 1)}
                className="px-4 py-2 text-sm font-medium rounded-xl border border-stone-300 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-100 cursor-pointer"
              >
                Siguiente
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
};

export default CatalogoHabitaciones;
