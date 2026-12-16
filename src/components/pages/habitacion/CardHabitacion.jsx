import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Eye, Users } from "lucide-react";
import { formatearFecha, formatearPrecio } from "../../../helpers/validaciones";
import { IMAGEN_HABITACION_RESPALDO } from "../../../helpers/datosHabitaciones";

// Si la foto no carga (URL rota o archivo borrado), se muestra la imagen de respaldo una sola vez.
const usarImagenRespaldo = (evento) => {
  const imagen = evento.currentTarget;
  if (imagen.dataset.respaldo) return;
  imagen.dataset.respaldo = "true";
  imagen.src = IMAGEN_HABITACION_RESPALDO;
};

const CardHabitacion = ({ habitacion }) => {
  const rutaDetalle = `/habitaciones/${habitacion._id}`;
  const capacidad = Number(habitacion.capacidad) || 1;

  return (
    <article className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
      {/* La foto lleva a la ficha completa */}
      <Link
        to={rutaDetalle}
        aria-label={`Ver ficha completa de ${habitacion.nombre}`}
        className="relative h-56 overflow-hidden bg-stone-200 block focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <img
          src={habitacion.imagen || IMAGEN_HABITACION_RESPALDO}
          alt={`${habitacion.nombre} - Habitación ${habitacion.numero}`}
          loading="lazy"
          onError={usarImagenRespaldo}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute inset-0 bg-obsidian/0 group-hover:bg-obsidian/35 transition-colors duration-300 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 text-obsidian text-xs font-semibold shadow-md">
            <Eye className="w-3.5 h-3.5 text-emerald-deep" aria-hidden="true" />
            Ver ficha completa
          </span>
        </div>

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-obsidian/85 text-gold-light backdrop-blur-sm">
            {habitacion.tipo}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-stone-800">
            Hab. #{habitacion.numero}
          </span>
        </div>
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold ${
            habitacion.disponible ? "bg-emerald-deep/90 text-emerald-50" : "bg-red-900/90 text-red-100"
          }`}
        >
          {habitacion.disponible ? "Disponible" : "No disponible"}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-xl font-bold text-obsidian mb-1.5 line-clamp-1">
          <Link to={rutaDetalle} className="hover:text-emerald-deep transition-colors">
            {habitacion.nombre}
          </Link>
        </h3>
        <p className="text-sm text-stone-600 line-clamp-2 mb-4 flex-1">{habitacion.descripcion}</p>

        <ul className="space-y-1.5 text-xs text-stone-500 border-t border-stone-100 pt-3 mb-4">
          <li className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gold" aria-hidden="true" />
            <span>
              Hasta {capacidad} {capacidad === 1 ? "huésped" : "huéspedes"}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-gold" aria-hidden="true" />
            <span>
              Temporada: {formatearFecha(habitacion.fechaInicioDisponible)} al{" "}
              {formatearFecha(habitacion.fechaFinDisponible)}
            </span>
          </li>
        </ul>

        <div className="flex items-end justify-between gap-3 pt-2 border-t border-stone-100">
          <div>
            <span className="text-xs text-stone-500 block">Por noche</span>
            <span className="text-xl font-bold text-emerald-deep">
              {formatearPrecio(habitacion.precio)}
            </span>
          </div>
          <Link
            to={rutaDetalle}
            className="inline-flex items-center gap-1.5 text-sm font-semibold bg-emerald-deep hover:bg-obsidian text-white px-4 py-2.5 rounded-xl transition-colors"
          >
            Ver y Reservar
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default CardHabitacion;
