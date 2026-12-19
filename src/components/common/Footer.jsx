import { Link } from "react-router-dom";
import { Building2, Mail, MapPin, Phone } from "lucide-react";

const SECCIONES = [
  { to: "/", label: "Página Principal" },
  { to: "/habitaciones", label: "Catálogo de Habitaciones" },
  { to: "/galeria", label: "Galería de Imágenes" },
  { to: "/quienes-somos", label: "Quiénes Somos" },
  { to: "/contacto", label: "Contacto y Ubicación" },
];

const Footer = () => (
  <footer className="bg-obsidian text-stone-300 border-t border-stone-800 mt-16">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10 text-center md:text-left">
      {/* Marca */}
      <div>
        <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
          <span className="w-9 h-9 rounded-full bg-emerald-deep text-gold-light flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </span>
          <div className="text-left">
            <p className="font-display text-lg font-bold text-white leading-tight">Rolling Grand Hotel</p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold-light">Hospitalidad Boutique</p>
          </div>
        </div>
        <p className="text-sm text-stone-400 leading-relaxed max-w-sm mx-auto md:mx-0">
          Arquitectura atemporal, confort contemporáneo y atención personalizada en el corazón de San
          Miguel de Tucumán.
        </p>
      </div>

      {/* Secciones */}
      <nav aria-label="Secciones del sitio">
        <h2 className="font-display text-base font-semibold text-white mb-4">Explorar el Hotel</h2>
        <ul className="space-y-2.5 text-sm">
          {SECCIONES.map((seccion) => (
            <li key={seccion.to}>
              <Link to={seccion.to} className="hover:text-gold-light transition-colors">
                {seccion.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Contacto */}
      <div>
        <h2 className="font-display text-base font-semibold text-white mb-4">Recepción 24 hs</h2>
        <ul className="space-y-3 text-sm text-stone-400">
          <li className="flex items-start justify-center md:justify-start gap-2.5">
            <MapPin className="w-4 h-4 text-gold-light shrink-0 mt-0.5" />
            <span className="max-w-[15rem] md:max-w-none text-left">Av. Sarmiento 845, San Miguel de Tucumán, Argentina</span>
          </li>
          <li className="flex items-center justify-center md:justify-start gap-2.5">
            <Phone className="w-4 h-4 text-gold-light shrink-0" />
            <a href="tel:+543815550100" className="hover:text-gold-light transition-colors">
              +54 381 555-0100
            </a>
          </li>
          <li className="flex items-center justify-center md:justify-start gap-2.5">
            <Mail className="w-4 h-4 text-gold-light shrink-0" />
            <a href="mailto:reservas@rollinghotel.com" className="hover:text-gold-light transition-colors">
              reservas@rollinghotel.com
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div className="border-t border-stone-800 py-5 text-center text-xs text-stone-500 px-4">
      © {new Date().getFullYear()} Rolling Grand Hotel — Proyecto Final Full Stack (RollingCode School).
      Todos los derechos reservados.
    </div>
  </footer>
);

export default Footer;
