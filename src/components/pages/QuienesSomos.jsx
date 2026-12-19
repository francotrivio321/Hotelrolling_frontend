import { Award, HeartHandshake, Leaf, Sparkles } from "lucide-react";

const VALORES = [
  {
    icono: HeartHandshake,
    titulo: "Hospitalidad Genuina",
    texto:
      "Cada huésped recibe atención cercana, anticipando necesidades antes de que surjan.",
  },
  {
    icono: Sparkles,
    titulo: "Excelencia en Diseño",
    texto:
      "Materiales nobles, iluminación cálida y mantenimiento impecable en cada habitación.",
  },
  {
    icono: Leaf,
    titulo: "Compromiso Sustentable",
    texto:
      "Energía eficiente, proveedores locales y reducción activa de plásticos de un solo uso.",
  },
  {
    icono: Award,
    titulo: "Innovación Digital",
    texto:
      "Reservas transparentes con disponibilidad verificada en tiempo real y gestión ágil.",
  },
];

const EQUIPO = [
  {
    nombre: "Valeria Mendoza",
    cargo: "Directora General",
    foto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
  },
  {
    nombre: "Martín Navarro",
    cargo: "Jefe de Recepción y Reservas",
    foto: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80",
  },
  {
    nombre: "Camila Ferreyra",
    cargo: "Chef Ejecutiva",
    foto: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80",
  },
];

const QuienesSomos = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Historia */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B]">
            Nuestra Historia
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1C1917] leading-tight">
            Más de una década creando experiencias memorables
          </h1>
          <p className="text-stone-600 leading-relaxed">
            <strong>Rolling Grand Hotel</strong> nació en San Miguel de Tucumán
            con la misión de fusionar la calidez del norte argentino con los
            estándares internacionales de la hotelería boutique.
          </p>
          <p className="text-stone-600 leading-relaxed">
            Hoy combinamos espacios renovados, gastronomía regional de autor y
            una plataforma digital de gestión hotelera diseñada para que
            reservar tu próxima estadía sea rápido, claro y seguro.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-3">
            <div className="bg-white border border-stone-200 rounded-2xl p-4 text-center">
              <span className="font-display text-2xl font-bold text-[#1B3B36] block">
                12+
              </span>
              <span className="text-xs text-stone-500">Años de trayectoria</span>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-4 text-center">
              <span className="font-display text-2xl font-bold text-[#1B3B36] block">
                4.9★
              </span>
              <span className="text-xs text-stone-500">Calificación media</span>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-4 text-center">
              <span className="font-display text-2xl font-bold text-[#1B3B36] block">
                24/7
              </span>
              <span className="text-xs text-stone-500">
                Atención personalizada
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden shadow-lg aspect-[4/3] bg-stone-200">
          <img
            src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80"
            alt="Patio y arquitectura del Rolling Grand Hotel"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Valores */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-2">
            Pilares del Servicio
          </p>
          <h2 className="font-display text-3xl font-bold text-[#1C1917]">
            Nuestros Valores
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALORES.map((val) => {
            const Icono = val.icono;
            return (
              <div
                key={val.titulo}
                className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-[#1B3B36]/10 text-[#1B3B36] flex items-center justify-center mb-4">
                  <Icono className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#1C1917] mb-2">
                  {val.titulo}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {val.texto}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Equipo */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-2">
            Anfitriones
          </p>
          <h2 className="font-display text-3xl font-bold text-[#1C1917]">
            Nuestro Equipo Directivo
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
          {EQUIPO.map((persona) => (
            <article
              key={persona.nombre}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm text-center"
            >
              <div className="aspect-[4/4] bg-stone-200 overflow-hidden">
                <img
                  src={persona.foto}
                  alt={`${persona.nombre} - ${persona.cargo}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl font-bold text-[#1C1917]">
                  {persona.nombre}
                </h3>
                <p className="text-sm text-[#B8860B] font-medium mt-0.5">
                  {persona.cargo}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default QuienesSomos;
