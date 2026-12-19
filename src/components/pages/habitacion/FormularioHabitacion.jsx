import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { ArrowLeft, Image as ImageIcon, Save, Upload } from "lucide-react";
import {
  buscarHabitacionPorId,
  crearHabitacion,
  editarHabitacion,
} from "../../../helpers/queries";
import { extraerErrorHttp } from "../../../helpers/api";
import {
  aInputDate,
  hoyISO,
  MAX_BYTES_IMAGEN,
  REGEX_URL_IMAGEN,
  SERVICIOS_DISPONIBLES,
  TIPOS_HABITACION,
  TIPOS_IMAGEN_PERMITIDOS,
} from "../../../helpers/validaciones";
import Spinner from "../../common/Spinner";
import AlertaErrorHttp from "../../common/AlertaErrorHttp";

const fechaUnAnioDespues = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

const FormularioHabitacion = ({ titulo = "Crear habitación" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const esEdicion = Boolean(id);

  const [cargando, setCargando] = useState(esEdicion);
  const [enviando, setEnviando] = useState(false);
  const [errorHttp, setErrorHttp] = useState(null);
  const [modoImagen, setModoImagen] = useState("archivo");
  const [previewImagen, setPreviewImagen] = useState("");
  const [servicios, setServicios] = useState([
    "Wi-Fi de alta velocidad",
    "Desayuno buffet incluido",
    "Aire acondicionado",
  ]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      disponible: true,
      capacidad: 2,
      fechaInicioDisponible: hoyISO(),
      fechaFinDisponible: fechaUnAnioDespues(),
      imagenUrl: "",
    },
  });

  const fechaInicioWatch = watch("fechaInicioDisponible");
  const imagenUrlWatch = watch("imagenUrl");
  const archivoWatch = watch("imagen");

  // Genera la vista previa cuando se selecciona un archivo local o se escribe una URL
  useEffect(() => {
    if (modoImagen === "archivo" && archivoWatch?.[0]) {
      const urlLocal = URL.createObjectURL(archivoWatch[0]);
      setPreviewImagen(urlLocal);
      return () => URL.revokeObjectURL(urlLocal);
    }
    if (modoImagen === "url" && imagenUrlWatch) {
      setPreviewImagen(imagenUrlWatch);
    }
  }, [archivoWatch, imagenUrlWatch, modoImagen]);

  // Si estamos en modo Editar, precarga los valores de la habitación desde la API
  useEffect(() => {
    if (!esEdicion) return;
    const cargar = async () => {
      try {
        const { data } = await buscarHabitacionPorId(id);
        const hab = data.habitacion;
        [
          "numero",
          "nombre",
          "tipo",
          "precio",
          "capacidad",
          "descripcion",
          "disponible",
        ].forEach((campo) => setValue(campo, hab[campo]));
        setValue("fechaInicioDisponible", aInputDate(hab.fechaInicioDisponible));
        setValue("fechaFinDisponible", aInputDate(hab.fechaFinDisponible));
        setValue("imagenUrl", hab.imagen);
        setServicios(hab.servicios || []);
        setPreviewImagen(hab.imagen);
        setModoImagen("url");
      } catch (error) {
        setErrorHttp(extraerErrorHttp(error));
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [esEdicion, id, setValue]);

  const toggleServicio = (serv) => {
    setServicios((prev) =>
      prev.includes(serv) ? prev.filter((s) => s !== serv) : [...prev, serv]
    );
  };

  // Envía el formulario (crear o editar) usando FormData hacia el backend
  const onSubmit = async (datos) => {
    try {
      setEnviando(true);
      setErrorHttp(null);
      const payload = {
        ...datos,
        servicios,
        imagen: modoImagen === "archivo" ? datos.imagen : null,
        imagenUrl: modoImagen === "url" ? datos.imagenUrl : "",
      };

      const { data } = esEdicion
        ? await editarHabitacion(id, payload)
        : await crearHabitacion(payload);
      await Swal.fire({
        title: esEdicion ? "Habitación actualizada" : "Habitación creada",
        text: data.mensaje,
        icon: "success",
        confirmButtonColor: "#1B3B36",
      });
      if (!esEdicion) reset();
      navigate("/administrador");
    } catch (error) {
      const parsed = extraerErrorHttp(error);
      setErrorHttp(parsed);
      Swal.fire({
        title: parsed.titulo,
        html: `<p>${parsed.mensaje}</p><p class="mt-2 text-xs text-stone-600"><strong>Qué hacer:</strong> ${parsed.solucion}</p>`,
        icon: "error",
        confirmButtonColor: "#1B3B36",
      });
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <Spinner texto="Cargando datos de la habitación..." />;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/administrador"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-[#1B3B36] mb-5"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al Panel de Administración
      </Link>

      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-9 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-1">
          Gestión de Catálogo
        </p>
        <h1 className="font-display text-3xl font-bold text-[#1C1917] mb-6">
          {titulo}
        </h1>

        {errorHttp && (
          <div className="mb-6">
            <AlertaErrorHttp error={errorHttp} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="hab-numero"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Número de habitación*
              </label>
              <input
                id="hab-numero"
                type="number"
                min={1}
                max={9999}
                placeholder="Ej: 205"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("numero", {
                  required: "El número es obligatorio",
                  min: { value: 1, message: "Mínimo 1" },
                  max: { value: 9999, message: "Máximo 9999" },
                })}
              />
              {errors.numero && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.numero.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="hab-nombre"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Nombre comercial*
              </label>
              <input
                id="hab-nombre"
                type="text"
                maxLength={100}
                placeholder="Ej: Suite Deluxe Vista al Parque"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("nombre", {
                  required: "El nombre es obligatorio",
                  minLength: { value: 4, message: "Mínimo 4 caracteres" },
                  maxLength: { value: 100, message: "Máximo 100 caracteres" },
                })}
              />
              {errors.nombre && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.nombre.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="hab-tipo"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Tipo de habitación*
              </label>
              <select
                id="hab-tipo"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("tipo", {
                  required: "Selecciona un tipo de habitación",
                })}
              >
                <option value="">Seleccionar...</option>
                {TIPOS_HABITACION.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.tipo && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.tipo.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="hab-precio"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Precio por noche (ARS)*
              </label>
              <input
                id="hab-precio"
                type="number"
                min={50}
                max={5000000}
                placeholder="Ej: 120000"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("precio", {
                  required: "El precio es obligatorio",
                  min: { value: 50, message: "Mínimo $50" },
                  max: { value: 5000000, message: "Máximo $5.000.000" },
                })}
              />
              {errors.precio && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.precio.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="hab-capacidad"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Capacidad (huéspedes)*
              </label>
              <input
                id="hab-capacidad"
                type="number"
                min={1}
                max={10}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("capacidad", {
                  required: "La capacidad es obligatoria",
                  min: { value: 1, message: "Mínimo 1" },
                  max: { value: 10, message: "Máximo 10" },
                })}
              />
              {errors.capacidad && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.capacidad.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label
                htmlFor="hab-inicio"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Disponible desde*
              </label>
              <input
                id="hab-inicio"
                type="date"
                className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("fechaInicioDisponible", {
                  required: "La fecha de inicio es obligatoria",
                })}
              />
              {errors.fechaInicioDisponible && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.fechaInicioDisponible.message}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="hab-fin"
                className="block text-sm font-medium text-stone-700 mb-1"
              >
                Disponible hasta*
              </label>
              <input
                id="hab-fin"
                type="date"
                min={fechaInicioWatch || hoyISO()}
                className="block w-full min-w-0 max-w-full appearance-none rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("fechaFinDisponible", {
                  required: "La fecha de fin es obligatoria",
                  validate: (val) =>
                    !fechaInicioWatch ||
                    val > fechaInicioWatch ||
                    "Debe ser posterior a la fecha de inicio",
                })}
              />
              {errors.fechaFinDisponible && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.fechaFinDisponible.message}
                </p>
              )}
            </div>
          </div>

          {/* Foto: archivo o URL */}
          <div className="bg-stone-50 rounded-2xl border border-stone-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-stone-800">
                Foto representativa
                {esEdicion ? " (opcional si conservas la actual)" : "*"}
              </span>
              <div className="inline-flex rounded-lg border border-stone-300 bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setModoImagen("archivo")}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-md font-medium cursor-pointer ${
                    modoImagen === "archivo"
                      ? "bg-[#1B3B36] text-white"
                      : "text-stone-600"
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" /> Subir archivo
                </button>
                <button
                  type="button"
                  onClick={() => setModoImagen("url")}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-md font-medium cursor-pointer ${
                    modoImagen === "url"
                      ? "bg-[#1B3B36] text-white"
                      : "text-stone-600"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Pegar URL
                </button>
              </div>
            </div>

            {modoImagen === "archivo" ? (
              <div>
                <input
                  id="hab-imagen"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  {...register("imagen", {
                    validate: {
                      requerido: (f) =>
                        esEdicion ||
                        modoImagen !== "archivo" ||
                        Boolean(f?.[0]) ||
                        "Debe seleccionar una imagen",
                      formato: (f) =>
                        !f?.[0] ||
                        TIPOS_IMAGEN_PERMITIDOS.includes(f[0].type) ||
                        "Solo JPG, PNG o WebP",
                      tamano: (f) =>
                        !f?.[0] ||
                        f[0].size <= MAX_BYTES_IMAGEN ||
                        "Máximo permitido 2 MB",
                    },
                  })}
                />
                {errors.imagen && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.imagen.message}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <input
                  id="hab-imagen-url"
                  type="text"
                  placeholder="https://images.unsplash.com/... o /images/..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
                  {...register("imagenUrl", {
                    validate: (val) => {
                      if (modoImagen !== "url" || (!val && esEdicion)) {
                        return true;
                      }
                      if (!val) return "Ingresa una URL de imagen válida";
                      return (
                        REGEX_URL_IMAGEN.test(val) ||
                        "URL o ruta de imagen no válida"
                      );
                    },
                  })}
                />
                {errors.imagenUrl && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.imagenUrl.message}
                  </p>
                )}
              </div>
            )}

            {previewImagen && (
              <div className="mt-2">
                <p className="text-xs text-stone-500 mb-1.5">Vista previa:</p>
                <img
                  src={previewImagen}
                  alt="Vista previa de la habitación"
                  className="w-full max-h-52 object-cover rounded-xl border border-stone-200"
                />
              </div>
            )}
          </div>

          {/* Servicios */}
          <div>
            <span className="block text-sm font-medium text-stone-700 mb-2">
              Servicios incluidos
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SERVICIOS_DISPONIBLES.map((serv) => {
                const activo = servicios.includes(serv);
                return (
                  <label
                    key={serv}
                    className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                      activo
                        ? "bg-emerald-50 border-[#1B3B36] text-[#1B3B36] font-medium"
                        : "bg-white border-stone-200 text-stone-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={activo}
                      onChange={() => toggleServicio(serv)}
                      className="accent-[#1B3B36]"
                    />
                    <span>{serv}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="hab-descripcion"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Descripción detallada*
            </label>
            <textarea
              id="hab-descripcion"
              rows={4}
              maxLength={600}
              placeholder="Describe la distribución, vistas, equipamiento y diferenciales..."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("descripcion", {
                required: "La descripción es obligatoria",
                minLength: { value: 10, message: "Mínimo 10 caracteres" },
                maxLength: { value: 600, message: "Máximo 600 caracteres" },
              })}
            />
            {errors.descripcion && (
              <p className="text-red-600 text-xs mt-1">
                {errors.descripcion.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <input
              id="hab-disponible"
              type="checkbox"
              className="w-4 h-4 accent-[#1B3B36]"
              {...register("disponible")}
            />
            <label
              htmlFor="hab-disponible"
              className="text-sm font-medium text-stone-700"
            >
              Habitación habilitada para recibir reservas
            </label>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={enviando}
              className="inline-flex items-center gap-2 bg-[#1B3B36] hover:bg-[#142c28] disabled:opacity-60 text-white font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {enviando
                ? "Guardando..."
                : esEdicion
                  ? "Guardar cambios"
                  : "Crear habitación"}
            </button>
            <Link
              to="/administrador"
              className="border border-stone-300 text-stone-700 hover:bg-stone-100 font-medium px-5 py-3 rounded-xl text-sm"
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
};

export default FormularioHabitacion;
