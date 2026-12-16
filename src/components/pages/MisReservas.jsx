import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { CalendarDays, Users, XCircle } from "lucide-react";
import { actualizarEstadoReserva, obtenerMisReservas } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { aInputDate, formatearFecha, formatearPrecio, hoyISO } from "../../helpers/validaciones";
import { IMAGEN_HABITACION_RESPALDO } from "../../helpers/datosHabitaciones";
import Spinner from "../common/Spinner";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const ESTILO_ESTADO = {
  confirmada: "bg-emerald-50 text-emerald-800 border-emerald-200",
  pendiente: "bg-amber-50 text-amber-800 border-amber-200",
  cancelada: "bg-red-50 text-red-800 border-red-200",
  finalizada: "bg-stone-100 text-stone-600 border-stone-200",
};

// Si una foto no carga, se reemplaza una sola vez por la imagen por defecto
const usarImagenRespaldo = (evento) => {
  const imagen = evento.currentTarget;
  if (imagen.dataset.respaldo) return;
  imagen.dataset.respaldo = "true";
  imagen.src = IMAGEN_HABITACION_RESPALDO;
};

// Una estadía termina el día de salida: desde ese día ya no se puede cancelar (igual que en el backend)
const yaFinalizo = (reserva) => aInputDate(reserva.fechaSalida) <= hoyISO();

const MisReservas = () => {
  const alertaRef = useRef(null);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorHttp, setErrorHttp] = useState(null);
  const [cancelandoId, setCancelandoId] = useState(null);

  useEffect(() => {
    let vigente = true;
    obtenerMisReservas()
      .then(({ data }) => {
        if (vigente) setReservas(Array.isArray(data.reservas) ? data.reservas : []);
      })
      .catch((error) => {
        if (vigente) setErrorHttp(extraerErrorHttp(error));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const mostrarError = (error) => {
    setErrorHttp(extraerErrorHttp(error));
    setTimeout(() => alertaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
  };

  const cancelarReserva = async (reserva) => {
    const respuesta = await Swal.fire({
      title: "¿Cancelar esta reserva?",
      text: `Se liberan las fechas del ${formatearFecha(reserva.fechaEntrada)} al ${formatearFecha(
        reserva.fechaSalida
      )}. Esta acción no se puede deshacer desde tu cuenta.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "Mantener reserva",
      confirmButtonColor: "#b91c1c",
      focusCancel: true,
    });
    if (!respuesta.isConfirmed) return;

    try {
      setCancelandoId(reserva._id);
      setErrorHttp(null);
      const { data } = await actualizarEstadoReserva(reserva._id, "cancelada");
      // Se conserva la habitación que ya se mostraba y se actualiza solo el estado
      setReservas((actuales) =>
        actuales.map((r) => (r._id === reserva._id ? { ...r, estado: data.reserva?.estado || "cancelada" } : r))
      );
      Swal.fire({
        title: "Reserva cancelada",
        text: "Las fechas quedaron libres.",
        icon: "success",
        confirmButtonColor: "#1b3b36",
      });
    } catch (error) {
      mostrarError(error);
    } finally {
      setCancelandoId(null);
    }
  };

  const activas = reservas.filter((r) => r.estado !== "cancelada" && !yaFinalizo(r)).length;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-2">Área de huésped</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-obsidian">Mis Reservas</h1>
          {!cargando && reservas.length > 0 && (
            <p className="text-sm text-stone-600 mt-1">
              {reservas.length} {reservas.length === 1 ? "reserva" : "reservas"} · {activas}{" "}
              {activas === 1 ? "próxima o en curso" : "próximas o en curso"}
            </p>
          )}
        </div>
        <Link
          to="/habitaciones"
          className="bg-emerald-deep hover:bg-obsidian text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
        >
          Nueva reserva
        </Link>
      </div>

      {errorHttp && (
        <div ref={alertaRef} className="mb-6">
          <AlertaErrorHttp error={errorHttp} />
        </div>
      )}

      {cargando ? (
        <Spinner texto="Cargando tus reservas..." />
      ) : reservas.length === 0 ? (
        !errorHttp && (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-obsidian">Todavía no tenés reservas</h2>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Mirá las habitaciones disponibles y reservá tu próxima estadía en pocos pasos.
            </p>
            <Link
              to="/habitaciones"
              className="inline-block bg-emerald-deep hover:bg-obsidian text-white text-sm font-semibold px-6 py-3 rounded-xl"
            >
              Ver habitaciones
            </Link>
          </div>
        )
      ) : (
        <ul className="space-y-4">
          {reservas.map((reserva) => {
            const habitacion = reserva.habitacion;
            const finalizada = reserva.estado !== "cancelada" && yaFinalizo(reserva);
            const estadoVisible = finalizada ? "finalizada" : reserva.estado;
            const puedeCancelar = reserva.estado !== "cancelada" && !finalizada;
            const noches = Number(reserva.noches) || 0;
            const huespedes = Number(reserva.huespedes) || 0;

            return (
              <li
                key={reserva._id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm flex flex-col sm:flex-row gap-5 items-start sm:items-center"
              >
                <img
                  src={habitacion?.imagen || IMAGEN_HABITACION_RESPALDO}
                  alt={habitacion?.nombre || "Habitación reservada"}
                  onError={usarImagenRespaldo}
                  loading="lazy"
                  className="w-full sm:w-36 h-28 object-cover rounded-xl bg-stone-200 shrink-0"
                />

                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-obsidian">
                      {habitacion ? (
                        <Link to={`/habitaciones/${habitacion._id}`} className="hover:text-emerald-deep hover:underline">
                          Habitación {habitacion.numero} · {habitacion.nombre}
                        </Link>
                      ) : (
                        "Habitación dada de baja"
                      )}
                    </h2>
                    <span
                      className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                        ESTILO_ESTADO[estadoVisible] || ESTILO_ESTADO.finalizada
                      }`}
                    >
                      {estadoVisible}
                    </span>
                  </div>

                  <ul className="flex flex-wrap gap-4 text-xs text-stone-600">
                    <li className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-gold" />
                      {formatearFecha(reserva.fechaEntrada)} al {formatearFecha(reserva.fechaSalida)} ({noches}{" "}
                      {noches === 1 ? "noche" : "noches"})
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-gold" /> {huespedes} {huespedes === 1 ? "huésped" : "huéspedes"}
                    </li>
                  </ul>

                  {reserva.comentarios && (
                    <p className="text-xs text-stone-500 italic">Pedido especial: {reserva.comentarios}</p>
                  )}
                </div>

                <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                  <div className="text-right">
                    <span className="text-xs text-stone-500 block">Total</span>
                    <span className="text-lg font-bold text-emerald-deep">{formatearPrecio(reserva.precioTotal)}</span>
                  </div>
                  {puedeCancelar && (
                    <button
                      type="button"
                      onClick={() => cancelarReserva(reserva)}
                      disabled={cancelandoId !== null}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {cancelandoId === reserva._id ? "Cancelando..." : "Cancelar"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default MisReservas;
