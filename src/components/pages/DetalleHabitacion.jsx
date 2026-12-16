import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Expand,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { buscarHabitacionPorId } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { formatearFecha, formatearPrecio } from "../../helpers/validaciones";
import {
  FOTOS_SERVICIOS,
  IMAGEN_HABITACION_RESPALDO,
  obtenerFichaHabitacion,
} from "../../helpers/datosHabitaciones";
import Spinner from "../common/Spinner";
import AlertaErrorHttp from "../common/AlertaErrorHttp";
import Error404 from "./Error404";

const CANTIDAD_FOTOS = 3;

// Si una foto no carga, se reemplaza una sola vez por la imagen por defecto
const usarImagenRespaldo = (evento) => {
  const imagen = evento.currentTarget;
  if (imagen.dataset.respaldo) return;
  imagen.dataset.respaldo = "true";
  imagen.src = IMAGEN_HABITACION_RESPALDO;
};

const DetalleHabitacion = () => {
  const { id } = useParams();
  const botonCerrarRef = useRef(null);

  const [habitacion, setHabitacion] = useState(null);
  const [fechasReservadas, setFechasReservadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const [indiceFoto, setIndiceFoto] = useState(0);
  const [vistaAmpliada, setVistaAmpliada] = useState(null);

  // Carga la habitación y sus fechas ocupadas cada vez que cambia el :id de la URL
  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setErrorCarga(null);
    setIndiceFoto(0);
    setVistaAmpliada(null);

    buscarHabitacionPorId(id)
      .then(({ data }) => {
        if (!vigente) return;
        setHabitacion(data.habitacion);
        setFechasReservadas(Array.isArray(data.fechasReservadas) ? data.fechasReservadas : []);
      })
      .catch((error) => {
        if (!vigente) return;
        setHabitacion(null);
        setErrorCarga(extraerErrorHttp(error));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [id]);

  // Vista ampliada: bloquea el scroll, enfoca "Cerrar" y responde a Escape y a las flechas
  useEffect(() => {
    if (!vistaAmpliada) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    botonCerrarRef.current?.focus();

    const manejarTecla = (evento) => {
      if (evento.key === "Escape") setVistaAmpliada(null);
      if (!vistaAmpliada.desdeCarrusel) return;
      if (evento.key === "ArrowLeft") setIndiceFoto((i) => (i - 1 + CANTIDAD_FOTOS) % CANTIDAD_FOTOS);
      if (evento.key === "ArrowRight") setIndiceFoto((i) => (i + 1) % CANTIDAD_FOTOS);
    };
    window.addEventListener("keydown", manejarTecla);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", manejarTecla);
    };
  }, [vistaAmpliada]);

  const moverCarrusel = (paso) => setIndiceFoto((i) => (i + paso + CANTIDAD_FOTOS) % CANTIDAD_FOTOS);

  if (cargando) return <Spinner texto="Cargando la habitación..." />;
  if (errorCarga?.codigo === 404) return <Error404 errorBackend={errorCarga} />;
  // Un id con formato inválido (400 del validador) tampoco corresponde a ninguna habitación
  if (errorCarga?.codigo === 400) return <Error404 />;
  if (errorCarga) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <AlertaErrorHttp error={errorCarga} />
        <Link
          to="/habitaciones"
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-deep hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Volver al catálogo de habitaciones
        </Link>
      </section>
    );
  }
  if (!habitacion) return null;

  const ficha = obtenerFichaHabitacion(habitacion);
  const piso = Math.max(1, Math.floor(Number(habitacion.numero) / 100));
  const servicios = Array.isArray(habitacion.servicios) ? habitacion.servicios : [];
  const serviciosConFoto = servicios
    .filter((nombre) => FOTOS_SERVICIOS[nombre])
    .map((nombre) => ({ nombre, ...FOTOS_SERVICIOS[nombre] }));

  // Carrusel: 1) habitación, 2) baño, 3) espacio o servicio incluido
  const fotosCarrusel = [
    { url: habitacion.imagen, titulo: habitacion.nombre, etiqueta: "Habitación" },
    { url: ficha.fotoBano, titulo: ficha.tituloBanoCarrusel, etiqueta: "Baño" },
    { url: ficha.fotoEspacioPrivado, titulo: ficha.tituloEspacioPrivado, etiqueta: "Incluido" },
  ];
  const fotoActual = fotosCarrusel[indiceFoto] || fotosCarrusel[0];
  const itemAmpliado = vistaAmpliada?.desdeCarrusel ? fotoActual : vistaAmpliada;

  const fichasTecnicas = [
    {
      icono: Maximize2,
      etiqueta: "Superficie y ubicación",
      detalle: `${ficha.superficie} · Piso ${piso} · Habitación ${habitacion.numero}`,
      foto: ficha.fotoSuperficie,
      tituloFoto: `Plano con medidas (${ficha.superficie})`,
      boton: "Ver plano",
      esPlano: true,
    },
    {
      icono: BedDouble,
      etiqueta: "Camas",
      detalle: ficha.camas,
      foto: ficha.fotoCamas,
      tituloFoto: `Camas de ${habitacion.nombre}`,
      boton: "Ver dormitorio",
    },
    {
      icono: Bath,
      etiqueta: "Baño y confort",
      detalle: ficha.bano,
      foto: ficha.fotoBano,
      tituloFoto: `Baño de ${habitacion.nombre}`,
      boton: "Ver baño",
    },
    {
      icono: MapPin,
      etiqueta: "Orientación y vistas",
      detalle: ficha.vista,
      foto: ficha.fotoVista,
      tituloFoto: `Vista desde ${habitacion.nombre}`,
      boton: "Ver vista",
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/habitaciones"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-emerald-deep mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          {/* Carrusel de 3 fotos */}
          <div className="space-y-3">
            <div className="relative w-full rounded-3xl overflow-hidden bg-stone-200 aspect-[16/10] shadow-md">
              <button
                type="button"
                onClick={() => setVistaAmpliada({ desdeCarrusel: true })}
                className="block w-full h-full cursor-zoom-in"
                aria-label={`Ampliar foto: ${fotoActual.titulo}`}
              >
                <img
                  key={fotoActual.url}
                  src={fotoActual.url}
                  alt={fotoActual.titulo}
                  onError={usarImagenRespaldo}
                  className="w-full h-full object-cover"
                />
              </button>

              <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
                <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-obsidian/85 text-gold-light">
                  {habitacion.tipo}
                </span>
                <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-obsidian">
                  Habitación {habitacion.numero} · Piso {piso}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    habitacion.disponible ? "bg-emerald-deep/90 text-white" : "bg-red-900/90 text-red-50"
                  }`}
                >
                  {habitacion.disponible ? "Disponible" : "No disponible"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => moverCarrusel(-1)}
                aria-label="Foto anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-obsidian/75 hover:bg-emerald-deep text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => moverCarrusel(1)}
                aria-label="Foto siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-obsidian/75 hover:bg-emerald-deep text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 py-3.5 flex flex-wrap items-end justify-between gap-3 pointer-events-none">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-gold-light font-semibold block">
                    {fotoActual.etiqueta} · {indiceFoto + 1} / {CANTIDAD_FOTOS}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-white">{fotoActual.titulo}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-obsidian/80 text-white text-xs font-medium">
                  <Expand className="w-3.5 h-3.5" /> Tocá la foto para ampliar
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {fotosCarrusel.map((foto, indice) => (
                <button
                  key={foto.etiqueta}
                  type="button"
                  onClick={() => setIndiceFoto(indice)}
                  aria-pressed={indiceFoto === indice}
                  aria-label={`Ver foto ${indice + 1}: ${foto.titulo}`}
                  className={`relative rounded-2xl overflow-hidden aspect-[16/10] border-2 cursor-pointer transition-all ${
                    indiceFoto === indice
                      ? "border-emerald-deep ring-2 ring-emerald-deep/30 shadow-md"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={foto.url}
                    alt=""
                    onError={usarImagenRespaldo}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 py-1.5 text-[11px] font-medium text-white text-left line-clamp-1">
                    {indice + 1} · {foto.etiqueta}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 space-y-7 shadow-sm">
            {/* Encabezado y precio */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-1">
                  Categoría {habitacion.tipo}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-obsidian mb-2">
                  {habitacion.nombre}
                </h1>
                <ul className="flex flex-wrap items-center gap-4 text-sm text-stone-600">
                  <li className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-gold" /> Hasta {habitacion.capacidad}{" "}
                    {Number(habitacion.capacidad) === 1 ? "huésped" : "huéspedes"}
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-gold" /> Temporada:{" "}
                    {formatearFecha(habitacion.fechaInicioDisponible)} al{" "}
                    {formatearFecha(habitacion.fechaFinDisponible)}
                  </li>
                </ul>
              </div>
              <div className="text-right">
                <span className="text-xs uppercase tracking-wider text-stone-500 block">Por noche</span>
                <span className="text-3xl font-bold text-emerald-deep">{formatearPrecio(habitacion.precio)}</span>
                <span className="text-xs text-stone-500 block">Impuestos incluidos</span>
              </div>
            </div>

            {/* 4 fichas técnicas: plano SVG, camas, baño y vistas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fichasTecnicas.map((item) => {
                const Icono = item.icono;
                return (
                  <div
                    key={item.etiqueta}
                    className="rounded-2xl bg-ivory border border-stone-200/80 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <Icono className="w-5 h-5 text-emerald-deep shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs uppercase tracking-wider text-stone-500 font-semibold">
                          {item.etiqueta}
                        </p>
                        <p className="text-sm font-medium text-obsidian">{item.detalle}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setVistaAmpliada({ url: item.foto, titulo: item.tituloFoto, esPlano: item.esPlano })
                      }
                      className="group relative block w-full rounded-xl overflow-hidden aspect-[16/9] border border-stone-200 cursor-zoom-in"
                    >
                      <img
                        src={item.foto}
                        alt={item.tituloFoto}
                        onError={usarImagenRespaldo}
                        loading="lazy"
                        className={`w-full h-full transition-transform duration-500 ${
                          item.esPlano ? "object-contain bg-ivory p-1" : "object-cover group-hover:scale-105"
                        }`}
                      />
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-obsidian/80 text-white text-[11px] font-medium group-hover:bg-emerald-deep">
                        <Expand className="w-3 h-3" /> {item.boton}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Descripción */}
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-obsidian flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold" /> Descripción y experiencia
              </h2>
              <p className="text-stone-700 leading-relaxed">{habitacion.descripcion}</p>
              <p className="text-stone-600 text-sm leading-relaxed">{ficha.experiencia}</p>
            </div>

            {/* Servicios dinámicos: vienen de la habitación guardada en el backend */}
            {servicios.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-obsidian">Servicios incluidos</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {servicios.map((servicio) => (
                    <li
                      key={servicio}
                      className="flex items-center gap-2.5 text-sm text-stone-700 bg-stone-50 border border-stone-200/70 rounded-xl px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-deep shrink-0" /> <span>{servicio}</span>
                    </li>
                  ))}
                </ul>

                {serviciosConFoto.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                    {serviciosConFoto.map((item) => (
                      <button
                        key={item.nombre}
                        type="button"
                        onClick={() => setVistaAmpliada({ url: item.foto, titulo: `${item.nombre}: ${item.texto}` })}
                        className="group bg-ivory border border-stone-200 rounded-2xl overflow-hidden text-left hover:border-emerald-deep transition-colors cursor-zoom-in"
                      >
                        <div className="aspect-[16/10] overflow-hidden bg-stone-200">
                          <img
                            src={item.foto}
                            alt={item.nombre}
                            onError={usarImagenRespaldo}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-bold text-emerald-deep">{item.nombre}</p>
                          <p className="text-[11px] text-stone-600 mt-0.5 leading-snug">{item.texto}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Horarios y políticas */}
            <div className="border-t border-stone-100 pt-6">
              <h2 className="font-display text-2xl font-bold text-obsidian mb-4">Horarios y políticas</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl border border-stone-200 p-3.5">
                  <p className="font-semibold text-emerald-deep flex items-center gap-1.5 mb-1">
                    <Clock className="w-4 h-4 text-gold" /> Check-in y check-out
                  </p>
                  <p className="text-xs text-stone-600">
                    Ingreso desde las <strong>14:00</strong>. Salida hasta las <strong>11:00</strong>. Recepción 24 hs.
                  </p>
                </div>
                <div className="rounded-xl border border-stone-200 p-3.5">
                  <p className="font-semibold text-emerald-deep flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-4 h-4 text-gold" /> Cancelación
                  </p>
                  <p className="text-xs text-stone-600">
                    Podés cancelar sin cargo desde <strong>Mis Reservas</strong> y las fechas se liberan al instante.
                  </p>
                </div>
                <div className="rounded-xl border border-stone-200 p-3.5">
                  <p className="font-semibold text-emerald-deep flex items-center gap-1.5 mb-1">
                    <Coffee className="w-4 h-4 text-gold" /> Del hotel
                  </p>
                  <p className="text-xs text-stone-600">
                    Ambiente libre de humo, Wi-Fi por fibra óptica y asistencia turística en recepción.
                  </p>
                </div>
              </div>
            </div>

            {/* Fechas ocupadas */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-amber-950 flex items-center gap-2 mb-2">
                <CalendarDays className="w-4 h-4 text-gold" /> Fechas ya reservadas
              </h3>
              {fechasReservadas.length === 0 ? (
                <p className="text-xs text-stone-700">No hay reservas próximas en esta habitación.</p>
              ) : (
                <ul className="space-y-1 text-xs text-amber-900">
                  {fechasReservadas.map((reserva) => (
                    <li key={reserva._id}>
                      Ocupada del <strong>{formatearFecha(reserva.fechaEntrada)}</strong> al{" "}
                      <strong>{formatearFecha(reserva.fechaSalida)}</strong> (el día de salida queda libre)
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Panel de reserva */}
        <aside className="lg:col-span-1">
          <div className="lg:sticky lg:top-24 bg-white rounded-2xl border border-stone-200 p-6 shadow-md space-y-2">
            <h2 className="font-display text-2xl font-bold text-obsidian">Reservar</h2>
            <p className="text-sm text-stone-500">
              {formatearPrecio(habitacion.precio)} por noche · hasta {habitacion.capacidad}{" "}
              {Number(habitacion.capacidad) === 1 ? "huésped" : "huéspedes"}
            </p>
          </div>
        </aside>
      </div>

      {/* Vista ampliada de fotos y planos */}
      {itemAmpliado && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-vista-ampliada"
          onClick={() => setVistaAmpliada(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(evento) => evento.stopPropagation()}
            className="relative max-w-4xl w-full bg-obsidian rounded-2xl overflow-hidden shadow-2xl border border-stone-700"
          >
            <button
              ref={botonCerrarRef}
              type="button"
              onClick={() => setVistaAmpliada(null)}
              aria-label="Cerrar vista ampliada"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {vistaAmpliada.desdeCarrusel && (
              <>
                <button
                  type="button"
                  onClick={() => moverCarrusel(-1)}
                  aria-label="Foto anterior"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-emerald-deep flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => moverCarrusel(1)}
                  aria-label="Foto siguiente"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-emerald-deep flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <img
              key={itemAmpliado.url}
              src={itemAmpliado.url}
              alt={itemAmpliado.titulo}
              onError={usarImagenRespaldo}
              className={`w-full max-h-[75vh] ${itemAmpliado.esPlano ? "object-contain bg-ivory p-2" : "object-cover"}`}
            />
            <div className="p-4 sm:p-5 text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-gold-light">
                  Habitación {habitacion.numero} · {habitacion.tipo}
                </p>
                <p id="titulo-vista-ampliada" className="font-display text-lg font-semibold">
                  {itemAmpliado.titulo}
                </p>
              </div>
              {vistaAmpliada.desdeCarrusel && (
                <span className="text-xs font-mono text-stone-300">
                  {indiceFoto + 1} / {CANTIDAD_FOTOS}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default DetalleHabitacion;
