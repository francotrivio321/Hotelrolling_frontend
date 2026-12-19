import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Ban,
  BedDouble,
  CalendarCheck,
  CheckCircle,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import {
  actualizarEstadoReserva,
  borrarHabitacion,
  borrarUsuario,
  cambiarEstadoUsuario,
  eliminarReserva,
  listarHabitaciones,
  listarReservasAdmin,
  listarUsuarios,
} from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { IMAGEN_HABITACION_RESPALDO } from "../../helpers/datosHabitaciones";
import { formatearFecha, formatearPrecio } from "../../helpers/validaciones";
import Spinner from "../common/Spinner";
import AlertaErrorHttp from "../common/AlertaErrorHttp";
import ModalEditarUsuario from "./admin/ModalEditarUsuario";

const Administrador = ({ usuarioLogueado }) => {
  const [tabActiva, setTabActiva] = useState("habitaciones");
  const [habitaciones, setHabitaciones] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorHttp, setErrorHttp] = useState(null);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

  // Carga las 3 colecciones del panel en paralelo con Promise.all
  useEffect(() => {
    const cargarTodo = async () => {
      try {
        setCargando(true);
        const [resHab, resUsr, resRes] = await Promise.all([
          listarHabitaciones({ pagina: 1, limite: 50 }),
          listarUsuarios(1, 50),
          listarReservasAdmin({ pagina: 1, limite: 50 }),
        ]);
        setHabitaciones(resHab.data.habitaciones || []);
        setUsuarios(resUsr.data.usuarios || []);
        setReservas(resRes.data.reservas || []);
      } catch (error) {
        setErrorHttp(extraerErrorHttp(error));
      } finally {
        setCargando(false);
      }
    };
    cargarTodo();
  }, []);

  // Reutiliza la confirmación de SweetAlert2 y manejo de errores HTTP para borrar/suspender
  const confirmarYEjecutar = async ({
    titulo,
    texto,
    textoBoton,
    colorBoton = "#b91c1c",
    tituloExito,
    accion,
  }) => {
    const res = await Swal.fire({
      title: titulo,
      text: texto,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: textoBoton,
      cancelButtonText: "Cancelar",
      confirmButtonColor: colorBoton,
    });
    if (!res.isConfirmed) return;

    try {
      const mensaje = await accion();
      Swal.fire(tituloExito, mensaje, "success");
    } catch (error) {
      const parsed = extraerErrorHttp(error);
      Swal.fire(parsed.titulo, `${parsed.mensaje} ${parsed.solucion}`, "error");
    }
  };

  const handleBorrarHabitacion = (hab) =>
    confirmarYEjecutar({
      titulo: `¿Eliminar Habitación #${hab.numero}?`,
      texto: `Se eliminará "${hab.nombre}" del sistema. Esta acción no se puede revertir.`,
      textoBoton: "Sí, eliminar",
      tituloExito: "Eliminada",
      accion: async () => {
        const { data } = await borrarHabitacion(hab._id);
        setHabitaciones((prev) => prev.filter((item) => item._id !== hab._id));
        return data.mensaje;
      },
    });

  const handleToggleSuspension = (usr) => {
    const nuevoEstado = usr.estado === "activo" ? "suspendido" : "activo";
    confirmarYEjecutar({
      titulo:
        nuevoEstado === "suspendido"
          ? `¿Suspender a ${usr.nombre}?`
          : `¿Reactivar a ${usr.nombre}?`,
      texto:
        nuevoEstado === "suspendido"
          ? "El usuario no podrá iniciar sesión ni reservar mientras esté suspendido."
          : "El usuario podrá volver a ingresar normalmente al sistema.",
      textoBoton:
        nuevoEstado === "suspendido" ? "Sí, suspender" : "Sí, reactivar",
      colorBoton: nuevoEstado === "suspendido" ? "#b45309" : "#1B3B36",
      tituloExito: "Estado actualizado",
      accion: async () => {
        const { data } = await cambiarEstadoUsuario(usr._id, nuevoEstado);
        setUsuarios((prev) =>
          prev.map((u) => (u._id === usr._id ? data.usuario : u))
        );
        return data.mensaje;
      },
    });
  };

  const handleBorrarUsuario = (usr) =>
    confirmarYEjecutar({
      titulo: `¿Eliminar al usuario ${usr.nombre}?`,
      texto:
        "Se eliminará la cuenta permanentemente y se liberarán sus reservas activas.",
      textoBoton: "Sí, eliminar",
      tituloExito: "Eliminado",
      accion: async () => {
        const { data } = await borrarUsuario(usr._id);
        setUsuarios((prev) => prev.filter((u) => u._id !== usr._id));
        return data.mensaje;
      },
    });

  const handleCambiarEstadoReserva = async (reservaId, nuevoEstado) => {
    try {
      const { data } = await actualizarEstadoReserva(reservaId, nuevoEstado);
      setReservas((prev) =>
        prev.map((r) => (r._id === reservaId ? data.reserva : r))
      );
      Swal.fire({
        title: "Reserva actualizada",
        text: data.mensaje,
        icon: "success",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (error) {
      const parsed = extraerErrorHttp(error);
      Swal.fire(parsed.titulo, `${parsed.mensaje} ${parsed.solucion}`, "error");
    }
  };

  const handleBorrarReserva = (res) =>
    confirmarYEjecutar({
      titulo: "¿Eliminar registro de reserva?",
      texto: "Esta acción borrará la reserva de la base de datos.",
      textoBoton: "Sí, borrar",
      tituloExito: "Eliminada",
      accion: async () => {
        const { data } = await eliminarReserva(res._id);
        setReservas((prev) => prev.filter((item) => item._id !== res._id));
        return data.mensaje;
      },
    });

  // Oculta cualquier cuenta admin de la tabla de usuarios por seguridad
  const usuariosVisibles = usuarios.filter((u) => u.rol !== "admin");

  const kpis = [
    {
      titulo: "Habitaciones",
      valor: habitaciones.length,
      icono: BedDouble,
      colores: "bg-[#1B3B36]/10 text-[#1B3B36]",
    },
    {
      titulo: "Usuarios registrados",
      valor: usuariosVisibles.length,
      icono: Users,
      colores: "bg-amber-100 text-[#B8860B]",
    },
    {
      titulo: "Reservas totales",
      valor: reservas.length,
      icono: CalendarCheck,
      colores: "bg-emerald-100 text-emerald-800",
    },
  ];

  const tabs = [
    {
      id: "habitaciones",
      label: `Habitaciones (${habitaciones.length})`,
      icono: BedDouble,
    },
    {
      id: "usuarios",
      label: `Usuarios (${usuariosVisibles.length})`,
      icono: Users,
    },
    {
      id: "reservas",
      label: `Reservas (${reservas.length})`,
      icono: CalendarCheck,
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-1">
            Control Operativo
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917]">
            Panel de Administración
          </h1>
        </div>
        <Link
          to="/administrador/habitaciones/crear"
          className="inline-flex items-center justify-center gap-2 bg-[#1B3B36] hover:bg-[#142c28] text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Nueva Habitación
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icono = kpi.icono;
          return (
            <div
              key={kpi.titulo}
              className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center gap-4"
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.colores}`}
              >
                <Icono className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-stone-500">
                  {kpi.titulo}
                </p>
                <p className="font-display text-2xl font-bold text-[#1C1917]">
                  {kpi.valor}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pestañas */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {tabs.map((tab) => {
          const Icono = tab.icono;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTabActiva(tab.id)}
              className={`flex-1 sm:flex-none whitespace-nowrap inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
                tabActiva === tab.id
                  ? "bg-[#1B3B36] text-white shadow-sm"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
              }`}
            >
              <Icono className="w-4 h-4 shrink-0" /> {tab.label}
            </button>
          );
        })}
      </div>

      {errorHttp && <AlertaErrorHttp error={errorHttp} />}

      {cargando ? (
        <Spinner texto="Cargando datos del panel..." />
      ) : (
        <>
          {/* TAB HABITACIONES */}
          {tabActiva === "habitaciones" && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              {/* Vista móvil y tablet en tarjetas (sin scroll horizontal) */}
              <div className="lg:hidden divide-y divide-stone-100">
                {habitaciones.length === 0 ? (
                  <p className="py-8 px-4 text-center text-sm text-stone-500">
                    No hay habitaciones cargadas todavía.
                  </p>
                ) : (
                  habitaciones.map((hab) => (
                    <div key={hab._id} className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={hab.imagen || IMAGEN_HABITACION_RESPALDO}
                          alt={hab.nombre}
                          onError={(e) => {
                            if (!e.currentTarget.dataset.respaldo) {
                              e.currentTarget.dataset.respaldo = "true";
                              e.currentTarget.src = IMAGEN_HABITACION_RESPALDO;
                            }
                          }}
                          className="w-16 h-12 rounded-lg object-cover bg-stone-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm text-[#1C1917] leading-snug">
                            #{hab.numero} — {hab.nombre}
                          </p>
                          <p className="text-xs text-stone-500 mt-0.5">
                            {hab.tipo} · Hasta {hab.capacidad} huésped(es)
                          </p>
                        </div>
                        <span
                          className={`shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                            hab.disponible
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {hab.disponible ? "Habilitada" : "Deshabilitada"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 pt-1 border-t border-stone-100">
                        <div>
                          <p className="font-semibold text-sm text-[#1B3B36]">
                            {formatearPrecio(hab.precio)}{" "}
                            <span className="font-normal text-xs text-stone-500">
                              / noche
                            </span>
                          </p>
                          <p className="text-stone-500">
                            {formatearFecha(hab.fechaInicioDisponible)} al{" "}
                            {formatearFecha(hab.fechaFinDisponible)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/administrador/habitaciones/editar/${hab._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 font-medium"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Editar
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleBorrarHabitacion(hab)}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-100 cursor-pointer"
                            title="Eliminar habitación"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Vista escritorio en tabla */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[760px]">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Habitación</th>
                      <th className="py-3.5 px-4">Tipo</th>
                      <th className="py-3.5 px-4">Precio / Noche</th>
                      <th className="py-3.5 px-4">Disponibilidad</th>
                      <th className="py-3.5 px-4">Estado</th>
                      <th className="py-3.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {habitaciones.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-stone-500"
                        >
                          No hay habitaciones cargadas todavía.
                        </td>
                      </tr>
                    ) : (
                      habitaciones.map((hab) => (
                        <tr key={hab._id} className="hover:bg-stone-50/70">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={hab.imagen || IMAGEN_HABITACION_RESPALDO}
                                alt={hab.nombre}
                                onError={(e) => {
                                  if (!e.currentTarget.dataset.respaldo) {
                                    e.currentTarget.dataset.respaldo = "true";
                                    e.currentTarget.src =
                                      IMAGEN_HABITACION_RESPALDO;
                                  }
                                }}
                                className="w-14 h-11 rounded-lg object-cover bg-stone-200 shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-[#1C1917]">
                                  #{hab.numero} — {hab.nombre}
                                </p>
                                <p className="text-xs text-stone-500">
                                  Hasta {hab.capacidad} huésped(es)
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-stone-700">
                            {hab.tipo}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#1B3B36]">
                            {formatearPrecio(hab.precio)}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-stone-600">
                            {formatearFecha(hab.fechaInicioDisponible)} al{" "}
                            {formatearFecha(hab.fechaFinDisponible)}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                hab.disponible
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {hab.disponible ? "Habilitada" : "Deshabilitada"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                to={`/administrador/habitaciones/editar/${hab._id}`}
                                className="p-2 rounded-lg text-stone-600 hover:text-[#1B3B36] hover:bg-stone-100"
                                title="Editar habitación"
                              >
                                <Pencil className="w-4 h-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleBorrarHabitacion(hab)}
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                title="Eliminar habitación"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB USUARIOS */}
          {tabActiva === "usuarios" && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              {/* Vista móvil y tablet en tarjetas (sin scroll horizontal) */}
              <div className="lg:hidden divide-y divide-stone-100">
                {usuariosVisibles.length === 0 ? (
                  <p className="py-8 px-4 text-center text-sm text-stone-500">
                    Todavía no hay usuarios registrados.
                  </p>
                ) : (
                  usuariosVisibles.map((usr) => {
                    const esMismoAdmin = usr._id === usuarioLogueado?._id;
                    return (
                      <div key={usr._id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#1C1917]">
                              {usr.nombre}{" "}
                              {esMismoAdmin && (
                                <span className="text-[11px] font-medium text-[#B8860B]">
                                  (Tú)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-stone-600 break-all">
                              {usr.email}
                            </p>
                            {usr.telefono && (
                              <p className="text-xs text-stone-500">
                                {usr.telefono}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span
                              className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                                usr.rol === "admin"
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {usr.rol}
                            </span>
                            <span
                              className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                                usr.estado === "activo"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {usr.estado}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-stone-100">
                          <button
                            type="button"
                            onClick={() => setUsuarioEditando(usr)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Editar
                          </button>
                          {!esMismoAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleSuspension(usr)}
                                className={`p-2 rounded-lg border cursor-pointer ${
                                  usr.estado === "activo"
                                    ? "text-amber-700 border-amber-200 hover:bg-amber-50"
                                    : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                                }`}
                                title={
                                  usr.estado === "activo"
                                    ? "Suspender cuenta"
                                    : "Reactivar cuenta"
                                }
                              >
                                {usr.estado === "activo" ? (
                                  <Ban className="w-4 h-4" />
                                ) : (
                                  <CheckCircle className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleBorrarUsuario(usr)}
                                className="p-2 rounded-lg text-red-600 border border-red-100 hover:bg-red-50 cursor-pointer"
                                title="Eliminar usuario"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Vista escritorio en tabla */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[740px]">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Usuario</th>
                      <th className="py-3.5 px-4">Correo</th>
                      <th className="py-3.5 px-4">Rol</th>
                      <th className="py-3.5 px-4">Estado</th>
                      <th className="py-3.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {usuariosVisibles.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-8 text-center text-stone-500"
                        >
                          Todavía no hay usuarios registrados.
                        </td>
                      </tr>
                    ) : (
                      usuariosVisibles.map((usr) => {
                        const esMismoAdmin = usr._id === usuarioLogueado?._id;
                        return (
                          <tr key={usr._id} className="hover:bg-stone-50/70">
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[#1C1917]">
                                {usr.nombre}{" "}
                                {esMismoAdmin && (
                                  <span className="text-[11px] font-medium text-[#B8860B]">
                                    (Tú)
                                  </span>
                                )}
                              </p>
                              {usr.telefono && (
                                <p className="text-xs text-stone-500">
                                  {usr.telefono}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-stone-600">
                              {usr.email}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full ${
                                  usr.rol === "admin"
                                    ? "bg-amber-100 text-amber-900"
                                    : "bg-stone-100 text-stone-700"
                                }`}
                              >
                                {usr.rol}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`text-xs font-semibold uppercase px-2.5 py-1 rounded-full ${
                                  usr.estado === "activo"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {usr.estado}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setUsuarioEditando(usr)}
                                  className="p-2 rounded-lg text-stone-600 hover:text-[#1B3B36] hover:bg-stone-100 cursor-pointer"
                                  title="Editar usuario"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                {/* El admin no puede suspenderse ni borrarse a sí mismo */}
                                {!esMismoAdmin && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleSuspension(usr)}
                                      className={`p-2 rounded-lg cursor-pointer ${
                                        usr.estado === "activo"
                                          ? "text-amber-700 hover:bg-amber-50"
                                          : "text-emerald-700 hover:bg-emerald-50"
                                      }`}
                                      title={
                                        usr.estado === "activo"
                                          ? "Suspender cuenta"
                                          : "Reactivar cuenta"
                                      }
                                    >
                                      {usr.estado === "activo" ? (
                                        <Ban className="w-4 h-4" />
                                      ) : (
                                        <CheckCircle className="w-4 h-4" />
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleBorrarUsuario(usr)}
                                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                      title="Eliminar usuario"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB RESERVAS */}
          {tabActiva === "reservas" && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              {/* Vista móvil y tablet en tarjetas (sin scroll horizontal) */}
              <div className="lg:hidden divide-y divide-stone-100">
                {reservas.length === 0 ? (
                  <p className="py-8 px-4 text-center text-sm text-stone-500">
                    Todavía no hay reservas registradas.
                  </p>
                ) : (
                  reservas.map((res) => (
                    <div key={res._id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#1C1917]">
                            {res.usuario?.nombre || "Usuario eliminado"}
                          </p>
                          <p className="text-xs text-stone-500 break-all">
                            {res.usuario?.email || "—"}
                          </p>
                        </div>
                        <span className="font-semibold text-sm text-[#1B3B36] shrink-0">
                          {formatearPrecio(res.precioTotal)}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-stone-700">
                        {res.habitacion
                          ? `#${res.habitacion.numero} — ${res.habitacion.nombre}`
                          : "Habitación eliminada"}
                      </p>
                      <p className="text-xs text-stone-500">
                        {formatearFecha(res.fechaEntrada)} →{" "}
                        {formatearFecha(res.fechaSalida)} ({res.noches} noche
                        {res.noches > 1 ? "s" : ""})
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                        <select
                          aria-label="Estado de reserva"
                          value={res.estado}
                          onChange={(e) =>
                            handleCambiarEstadoReserva(res._id, e.target.value)
                          }
                          className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium bg-white"
                        >
                          <option value="confirmada">Confirmada</option>
                          <option value="pendiente">Pendiente</option>
                          <option value="cancelada">Cancelada</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleBorrarReserva(res)}
                          className="p-2 rounded-lg text-red-600 border border-red-100 hover:bg-red-50 cursor-pointer"
                          title="Eliminar reserva"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Vista escritorio en tabla */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[780px]">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                    <tr>
                      <th className="py-3.5 px-4">Huésped</th>
                      <th className="py-3.5 px-4">Habitación</th>
                      <th className="py-3.5 px-4">Fechas</th>
                      <th className="py-3.5 px-4">Total</th>
                      <th className="py-3.5 px-4">Estado</th>
                      <th className="py-3.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {reservas.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-stone-500"
                        >
                          Todavía no hay reservas registradas.
                        </td>
                      </tr>
                    ) : (
                      reservas.map((res) => (
                        <tr key={res._id} className="hover:bg-stone-50/70">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#1C1917]">
                              {res.usuario?.nombre || "Usuario eliminado"}
                            </p>
                            <p className="text-xs text-stone-500">
                              {res.usuario?.email || "—"}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            {res.habitacion
                              ? `#${res.habitacion.numero} — ${res.habitacion.nombre}`
                              : "Habitación eliminada"}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-stone-600">
                            {formatearFecha(res.fechaEntrada)} →{" "}
                            {formatearFecha(res.fechaSalida)} ({res.noches}{" "}
                            noche
                            {res.noches > 1 ? "s" : ""})
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#1B3B36]">
                            {formatearPrecio(res.precioTotal)}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label="Estado de reserva"
                              value={res.estado}
                              onChange={(e) =>
                                handleCambiarEstadoReserva(
                                  res._id,
                                  e.target.value
                                )
                              }
                              className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium bg-white"
                            >
                              <option value="confirmada">Confirmada</option>
                              <option value="pendiente">Pendiente</option>
                              <option value="cancelada">Cancelada</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleBorrarReserva(res)}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Eliminar reserva"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {usuarioEditando && (
        <ModalEditarUsuario
          usuario={usuarioEditando}
          esUsuarioActual={usuarioEditando._id === usuarioLogueado?._id}
          onCerrar={() => setUsuarioEditando(null)}
          onActualizado={(usuarioActualizado) =>
            setUsuarios((prev) =>
              prev.map((u) =>
                u._id === usuarioActualizado._id ? usuarioActualizado : u
              )
            )
          }
        />
      )}
    </section>
  );
};

export default Administrador;
