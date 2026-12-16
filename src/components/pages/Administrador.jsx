import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  BedDouble,
  CalendarCheck,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import {
  borrarHabitacion,
  listarHabitaciones,
  listarReservasAdmin,
  listarUsuarios,
} from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { formatearFecha, formatearPrecio } from "../../helpers/validaciones";
import Spinner from "../common/Spinner";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const Administrador = () => {
  const [tabActiva, setTabActiva] = useState("habitaciones");
  const [habitaciones, setHabitaciones] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorHttp, setErrorHttp] = useState(null);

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

  // Reutiliza la confirmación de SweetAlert2 y manejo de errores HTTP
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
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                tabActiva === tab.id
                  ? "bg-[#1B3B36] text-white shadow-sm"
                  : "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50"
              }`}
            >
              <Icono className="w-4 h-4" /> {tab.label}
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
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-x-auto">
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
                              src={hab.imagen}
                              alt={hab.nombre}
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
          )}
        </>
      )}
    </section>
  );
};

export default Administrador;
