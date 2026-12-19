import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Waves,
  Wifi,
} from "lucide-react";
import { listarHabitaciones } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import {
  formatearPrecio,
  hoyISO,
  TIPOS_HABITACION,
} from "../../helpers/validaciones";
import Spinner from "../common/Spinner";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const SERVICIOS_HOTEL = [
  {
    icono: Coffee,
    titulo: "Desayuno Gourmet",
    descripcion:
      "Buffet artesanal con pastelería regional, café de especialidad y opciones orgánicas.",
  },
  {
    icono: Waves,
    titulo: "Spa & Piscina Climatizada",
    descripcion:
      "Circuito hídrico, sauna finlandés y solárium con vista panorámica.",
  },
  {
    icono: Wifi,
    titulo: "Conectividad Total",
    descripcion:
      "Wi-Fi fibra óptica en todas las suites y espacios de coworking silenciosos.",
  },
  {
    icono: ShieldCheck,
    titulo: "Recepción & Seguridad 24 hs",
    descripcion:
      "Conserjería bilingüe, estacionamiento cubierto y check-in personalizado.",
  },
];

const Inicio = () => {
  const [destacadas, setDestacadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorHttp, setErrorHttp] = useState(null);
  const [fechaEntrada, setFechaEntrada] = useState("");
  const [fechaSalida, setFechaSalida] = useState("");
  const [tipo, setTipo] = useState("Todas");
  const navigate = useNavigate();

  // Trae las 3 primeras habitaciones disponibles para mostrar en la portada
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await listarHabitaciones({
          pagina: 1,
          limite: 3,
          disponible: "true",
        });
        setDestacadas(data.habitaciones || []);
      } catch (error) {
        setErrorHttp(extraerErrorHttp(error));
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  const buscarDisponibilidad = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (fechaEntrada) params.set("fechaEntrada", fechaEntrada);
    if (fechaSalida) params.set("fechaSalida", fechaSalida);
    if (tipo !== "Todas") params.set("tipo", tipo);
    navigate(`/habitaciones?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#1C1917] text-white">
        <img
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1800&q=80"
          alt="Fachada iluminada del Rolling Grand Hotel"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1C1917]/75 via-[#1C1917]/55 to-[#1C1917]/90" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.18em] bg-[#D4AF37]/20 text-[#E5C158] border border-[#D4AF37]/40 mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Hospitalidad 5 Estrellas en
              Tucumán
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Descanso atemporal diseñado para estancias inolvidables
            </h1>
            <p className="text-base sm:text-lg text-stone-200 leading-relaxed mb-8 max-w-2xl">
              En Rolling Grand Hotel combinamos elegancia boutique, suites
              luminosas y reserva online con verificación de disponibilidad en
              tiempo real.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link
                to="/habitaciones"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#c29d2c] text-[#1C1917] font-semibold px-6 py-3.5 rounded-xl transition-colors shadow-lg"
              >
                Explorar Habitaciones <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/galeria"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-medium px-6 py-3.5 rounded-xl backdrop-blur-sm transition-colors"
              >
                Ver Galería
              </Link>
            </div>
          </div>

          {/* Buscador rápido */}
          <form
            onSubmit={buscarDisponibilidad}
            className="mt-12 bg-[#FAF8F5] text-[#1C1917] rounded-2xl p-4 sm:p-6 shadow-2xl border border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
          >
            <div className="min-w-0">
              <label
                htmlFor="hero-entrada"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Check-in
              </label>
              <input
                id="hero-entrada"
                type="date"
                min={hoyISO()}
                value={fechaEntrada}
                onChange={(e) => {
                  const nuevaEntrada = e.target.value;
                  setFechaEntrada(nuevaEntrada);
                  if (fechaSalida && nuevaEntrada && fechaSalida < nuevaEntrada) {
                    setFechaSalida("");
                  }
                }}
                className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="hero-salida"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Check-out
              </label>
              <input
                id="hero-salida"
                type="date"
                min={fechaEntrada || hoyISO()}
                value={fechaSalida}
                onChange={(e) => setFechaSalida(e.target.value)}
                className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              />
            </div>
            <div>
              <label
                htmlFor="hero-tipo"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Tipo de habitación
              </label>
              <select
                id="hero-tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              >
                <option value="Todas">Todas las categorías</option>
                {TIPOS_HABITACION.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#1B3B36] hover:bg-[#142c28] text-white font-semibold py-2.5 px-5 rounded-xl transition-colors cursor-pointer h-[42px]"
            >
              <Search className="w-4 h-4" /> Buscar disponibilidad
            </button>
          </form>
        </div>
      </section>

      {/* Servicios destacados */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-2">
            Experiencia Integral
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917] mb-3">
            Pensado para cada detalle de tu viaje
          </h2>
          <p className="text-stone-600 text-sm sm:text-base">
            Desde viajes corporativos hasta escapadas en familia, ofrecemos
            instalaciones modernas con calidez artesanal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICIOS_HOTEL.map((item) => {
            const Icono = item.icono;
            return (
              <div
                key={item.titulo}
                className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-sm hover:border-[#D4AF37]/60 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1B3B36]/10 text-[#1B3B36] flex items-center justify-center mb-4">
                  <Icono className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1C1917] mb-2">
                  {item.titulo}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {item.descripcion}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Habitaciones destacadas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-2">
              Nuestro Catálogo
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917]">
              Habitaciones Destacadas
            </h2>
          </div>
          <Link
            to="/habitaciones"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3B36] hover:text-[#B8860B] transition-colors"
          >
            Ver catálogo completo <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {cargando && <Spinner texto="Cargando habitaciones destacadas..." />}
        {!cargando && errorHttp && <AlertaErrorHttp error={errorHttp} />}
        {!cargando && !errorHttp && destacadas.length === 0 && (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-stone-600">
            Aún no hay habitaciones cargadas en el catálogo. Si eres
            administrador, puedes agregarlas desde el Panel de Administración.
          </div>
        )}
        {!cargando && !errorHttp && destacadas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {destacadas.map((hab) => (
              <article
                key={hab._id}
                className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <Link
                  to={`/habitaciones/${hab._id}`}
                  className="relative aspect-[16/10] bg-stone-200 overflow-hidden block"
                >
                  <img
                    src={hab.imagen}
                    alt={hab.nombre}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-[#1B3B36]/90 text-[#E5C158] text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
                    {hab.tipo}
                  </span>
                </Link>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
                    <span>Habitación #{hab.numero}</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> Hasta {hab.capacidad}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1C1917] mb-2">
                    {hab.nombre}
                  </h3>
                  <p className="text-sm text-stone-600 line-clamp-2 mb-4 flex-1">
                    {hab.descripcion}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                    <div>
                      <span className="font-display text-xl font-bold text-[#1B3B36]">
                        {formatearPrecio(hab.precio)}
                      </span>
                      <span className="text-xs text-stone-500"> / noche</span>
                    </div>
                    <Link
                      to={`/habitaciones/${hab._id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3B36] hover:text-[#B8860B] transition-colors"
                    >
                      Ver detalle <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="bg-[#1B3B36] text-white rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="flex items-center gap-1 text-[#E5C158] mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <span className="ml-2 text-xs uppercase tracking-widest text-emerald-100">
                4.9 / 5 en opiniones verificadas
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mb-3">
              ¿Listo para planificar tu próxima estadía?
            </h2>
            <p className="text-emerald-100/90 text-sm sm:text-base">
              Crea tu cuenta en segundos, consulta disponibilidad real y gestiona
              todas tus reservas desde un solo lugar.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/registro"
              className="bg-[#D4AF37] hover:bg-[#c29d2c] text-[#1C1917] font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Crear Cuenta Gratis
            </Link>
            <Link
              to="/contacto"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-medium px-6 py-3 rounded-xl transition-colors"
            >
              Consultar a Recepción
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Inicio;
