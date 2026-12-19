import { useEffect, useRef, useState } from "react";
import { Clock, Eye, MapPin, X } from "lucide-react";

const FOTOS_GALERIA = [
  {
    id: 1,
    titulo: "Lobby Principal & Recepción",
    categoria: "Espacios",
    url: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80",
    horario: "Atención 24 hs",
    ubicacion: "Planta Baja — Acceso Principal",
    descripcion:
      "Nuestro hall de ingreso combina arquitectura contemporánea con iluminación cálida y patios internos abiertos. Cuenta con recepción bilingüe las 24 horas, check-in ágil, guardaequipaje seguro, servicio de conserjería y sectores de estar silenciosos para recibir a cada huésped.",
  },
  {
    id: 2,
    titulo: "Piscina Climatizada & Solárium",
    categoria: "Spa & Piscina",
    url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    horario: "Todos los días de 08:00 a 22:00 hs",
    ubicacion: "Patio Central — Jardín Exterior",
    descripcion:
      "Piscina climatizada rodeada por un deck de piedra natural, reposeras ergonómicas, sombrillas y vegetación autóctona. Incluye servicio de toallas de cortesía, bar de jugos naturales junto al agua e iluminación nocturna para disfrutar también al atardecer.",
  },
  {
    id: 3,
    titulo: "Restaurante de Autor",
    categoria: "Gastronomía",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    horario: "Almuerzo 12:30–15:30 hs · Cena 20:00–23:30 hs",
    ubicacion: "Planta Baja — Salón Principal",
    descripcion:
      "Propuesta culinaria que fusiona sabores regionales del norte argentino con técnicas contemporáneas. Ofrece carta de estación elaborada con productores locales, opciones vegetarianas y sin TACC, y una cava curada con vinos de altura de los Valles Calchaquíes.",
  },
  {
    id: 4,
    titulo: "Circuito de Spa y Relax",
    categoria: "Spa & Piscina",
    url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80",
    horario: "Todos los días de 09:00 a 21:00 hs",
    ubicacion: "Piso 1 — Ala Bienestar",
    descripcion:
      "Un refugio de calma pensado para desconectar por completo. Dispone de sauna seco, baño de vapor, duchas escocesas, salas privadas para masajes descontracturantes y aromaterapia con aceites esenciales orgánicos, además de té herbal de cortesía.",
  },
  {
    id: 5,
    titulo: "Desayuno Buffet Artesanal",
    categoria: "Gastronomía",
    url: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&w=1200&q=80",
    horario: "Todos los días de 07:00 a 10:30 hs",
    ubicacion: "Salón Comedor & Galería Jardín",
    descripcion:
      "Incluido en todas las categorías de habitaciones. Ofrece pastelería recién horneada, panes de masa madre, frutas frescas de estación, yogures artesanales, quesos y fiambres regionales, huevos preparados al momento, jugos naturales y café de especialidad.",
  },
  {
    id: 6,
    titulo: "Lounge Nocturno & Bar",
    categoria: "Espacios",
    url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80",
    horario: "Todos los días de 18:00 a 01:00 hs",
    ubicacion: "Entrepiso — Terraza Lounge",
    descripcion:
      "Ambiente íntimo de diseño con música ambiental seleccionada, coctelería de autor, destilados premium y tapas gourmet. Ideal para cerrar una jornada laboral, reunirse con amigos o disfrutar de una copa tranquila antes de descansar.",
  },
];

const CATEGORIAS = ["Todas", "Espacios", "Gastronomía", "Spa & Piscina"];

const Galeria = () => {
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [fotoSeleccionada, setFotoSeleccionada] = useState(null);
  const botonCerrarRef = useRef(null);

  const fotosFiltradas =
    categoriaActiva === "Todas"
      ? FOTOS_GALERIA
      : FOTOS_GALERIA.filter((foto) => foto.categoria === categoriaActiva);

  const cerrarModal = () => setFotoSeleccionada(null);

  // Con el modal abierto se bloquea el scroll de la página, se cierra con Escape
  // y el foco pasa al botón de cerrar.
  useEffect(() => {
    if (!fotoSeleccionada) return undefined;

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    botonCerrarRef.current?.focus();

    const alPresionarTecla = (evento) => {
      if (evento.key === "Escape") cerrarModal();
    };
    window.addEventListener("keydown", alPresionarTecla);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", alPresionarTecla);
    };
  }, [fotoSeleccionada]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-2">
          Recorrido Visual
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-obsidian mb-3">
          Galería de Imágenes
        </h1>
        <p className="text-stone-600 text-sm sm:text-base">
          Descubrí cada rincón de Rolling Grand Hotel: nuestros espacios comunes,
          gastronomía de estación y áreas de bienestar.
        </p>
      </div>

      {/* Filtros de categoría */}
      <div className="flex flex-wrap justify-center gap-2 mb-10" role="group" aria-label="Filtrar por categoría">
        {CATEGORIAS.map((categoria) => (
          <button
            key={categoria}
            type="button"
            onClick={() => setCategoriaActiva(categoria)}
            aria-pressed={categoriaActiva === categoria}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              categoriaActiva === categoria
                ? "bg-emerald-deep text-white shadow-sm"
                : "bg-white text-stone-700 border border-stone-200 hover:border-gold"
            }`}
          >
            {categoria}
          </button>
        ))}
      </div>

      {/* Grilla de fotos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {fotosFiltradas.map((foto) => (
          <button
            key={foto.id}
            type="button"
            onClick={() => setFotoSeleccionada(foto)}
            aria-label={`Ver detalle de ${foto.titulo}`}
            className="group relative rounded-2xl overflow-hidden bg-stone-200 aspect-[4/3] text-left shadow-sm hover:shadow-xl transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <img
              src={foto.url}
              alt={foto.titulo}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 text-obsidian text-xs font-semibold shadow">
              <Eye className="w-3.5 h-3.5 text-emerald-deep" />
              Ver detalle
            </span>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex flex-col justify-end p-5">
              <span className="text-[11px] uppercase tracking-widest text-gold-light font-semibold">
                {foto.categoria}
              </span>
              <h2 className="font-display text-lg font-bold text-white">{foto.titulo}</h2>
            </div>
          </button>
        ))}
      </div>

      {/* Modal con la descripción completa */}
      {fotoSeleccionada && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="galeria-modal-titulo"
          onClick={cerrarModal}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(evento) => evento.stopPropagation()}
            className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-obsidian rounded-3xl shadow-2xl border border-stone-700"
          >
            <button
              ref={botonCerrarRef}
              type="button"
              onClick={cerrarModal}
              aria-label="Cerrar vista ampliada"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/65 text-white hover:bg-black flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={fotoSeleccionada.url}
              alt={fotoSeleccionada.titulo}
              className="w-full h-56 sm:h-72 object-cover"
            />

            <div className="p-5 sm:p-6 text-white space-y-2.5">
              <div>
                <p className="text-xs uppercase tracking-widest text-gold-light font-semibold">
                  {fotoSeleccionada.categoria}
                </p>
                <h2 id="galeria-modal-titulo" className="font-display text-2xl font-bold mt-0.5">
                  {fotoSeleccionada.titulo}
                </h2>
              </div>

              <p className="text-sm text-stone-300 leading-relaxed">
                {fotoSeleccionada.descripcion}
              </p>

              <div className="flex flex-wrap gap-3 pt-2 border-t border-stone-800 text-xs text-stone-300">
                <span className="inline-flex items-center gap-1.5 bg-stone-800/90 px-3 py-1.5 rounded-full">
                  <Clock className="w-3.5 h-3.5 text-gold-light" />
                  {fotoSeleccionada.horario}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-stone-800/90 px-3 py-1.5 rounded-full">
                  <MapPin className="w-3.5 h-3.5 text-gold-light" />
                  {fotoSeleccionada.ubicacion}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Galeria;
