import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { enviarMensajeContacto } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const DATOS_HOTEL = [
  {
    icono: MapPin,
    titulo: "Dirección",
    valor: "Av. Sarmiento 845, San Miguel de Tucumán, Tucumán, Argentina",
  },
  {
    icono: Phone,
    titulo: "Teléfono & WhatsApp",
    valor: "+54 381 555-0100",
    enlace: "tel:+543815550100",
  },
  {
    icono: Mail,
    titulo: "Correo electrónico",
    valor: "reservas@rollinghotel.com",
    enlace: "mailto:reservas@rollinghotel.com",
  },
  {
    icono: Clock,
    titulo: "Horarios",
    valor: "Check-in: 14:00 hs · Check-out: 11:00 hs · Recepción 24 hs",
  },
];

// Mismos límites que el validador del backend (validarContacto.js), que mide el texto sin espacios de los extremos.
const largoSinEspacios = (min, max, campo) => (valor) => {
  const largo = valor.trim().length;
  if (largo < min) return `${campo} debe tener al menos ${min} caracteres`;
  if (largo > max) return `${campo} puede tener hasta ${max} caracteres`;
  return true;
};

const claseInput =
  "w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-deep";

const Contacto = () => {
  const [enviando, setEnviando] = useState(false);
  const [errorHttp, setErrorHttp] = useState(null);
  const alertaRef = useRef(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: "onTouched" });

  const bordeCampo = (campo) => (errors[campo] ? "border-red-400" : "border-stone-300");

  const onSubmit = async (datos) => {
    const consulta = {
      nombre: datos.nombre.trim(),
      email: datos.email.trim(),
      asunto: datos.asunto.trim(),
      mensaje: datos.mensaje.trim(),
    };

    try {
      setEnviando(true);
      setErrorHttp(null);
      const { data } = await enviarMensajeContacto(consulta);
      reset();
      Swal.fire({
        title: "Consulta enviada",
        text: data?.mensaje || "Recibimos tu consulta y te responderemos pronto.",
        icon: "success",
        confirmButtonColor: "#1b3b36",
      });
    } catch (error) {
      setErrorHttp(extraerErrorHttp(error));
      // Lleva la vista a la alerta para que se vea la causa y la solución.
      requestAnimationFrame(() =>
        alertaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-2">
          Atención al Huésped
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-obsidian mb-3">
          Contacto y Ubicación
        </h1>
        <p className="text-stone-600 text-sm sm:text-base">
          ¿Consultas sobre eventos, tarifas corporativas o tu reserva? Escribinos y nuestro
          equipo de recepción te responderá a la brevedad.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Datos del hotel */}
        <aside className="lg:col-span-2 bg-emerald-deep text-white rounded-3xl p-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-gold-light">
              Información del Hotel
            </h2>
            <ul className="space-y-5 text-sm text-emerald-50/90">
              {DATOS_HOTEL.map(({ icono: Icono, titulo, valor, enlace }) => (
                <li key={titulo} className="flex items-start gap-3">
                  <Icono className="w-5 h-5 text-gold-light shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="block text-white">{titulo}</strong>
                    {enlace ? (
                      <a href={enlace} className="hover:text-gold-light transition-colors">
                        {valor}
                      </a>
                    ) : (
                      valor
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/15 bg-black/15 flex items-center justify-center text-center p-6">
            <div>
              <MapPin className="w-8 h-8 text-gold-light mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-white">Zona Norte — Barrio Norte, Tucumán</p>
              <p className="text-xs text-emerald-100/75 mt-1">
                A 5 minutos de Plaza Independencia y 15 minutos del Aeropuerto
              </p>
            </div>
          </div>
        </aside>

        {/* Formulario */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-2xl font-bold text-obsidian mb-5">
            Envianos un mensaje
          </h2>

          {errorHttp && (
            <div ref={alertaRef} className="mb-5">
              <AlertaErrorHttp error={errorHttp} />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contacto-nombre" className="block text-sm font-medium text-stone-700 mb-1">
                  Nombre completo*
                </label>
                <input
                  id="contacto-nombre"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Ej: Laura González"
                  aria-invalid={errors.nombre ? "true" : "false"}
                  aria-describedby={errors.nombre ? "contacto-nombre-error" : undefined}
                  className={`${claseInput} ${bordeCampo("nombre")}`}
                  {...register("nombre", {
                    required: "Tu nombre es obligatorio",
                    validate: largoSinEspacios(3, 100, "El nombre"),
                  })}
                />
                {errors.nombre && (
                  <p id="contacto-nombre-error" className="text-red-600 text-xs mt-1">
                    {errors.nombre.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contacto-email" className="block text-sm font-medium text-stone-700 mb-1">
                  Correo electrónico*
                </label>
                <input
                  id="contacto-email"
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  placeholder="tu@correo.com"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "contacto-email-error" : undefined}
                  className={`${claseInput} ${bordeCampo("email")}`}
                  {...register("email", {
                    required: "El correo electrónico es obligatorio",
                    validate: (valor) =>
                      REGEX_EMAIL.test(valor.trim()) || "Ingresá un correo electrónico válido",
                  })}
                />
                {errors.email && (
                  <p id="contacto-email-error" className="text-red-600 text-xs mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="contacto-asunto" className="block text-sm font-medium text-stone-700 mb-1">
                Asunto*
              </label>
              <input
                id="contacto-asunto"
                type="text"
                maxLength={120}
                placeholder="Ej: Consulta sobre disponibilidad para grupo familiar"
                aria-invalid={errors.asunto ? "true" : "false"}
                aria-describedby={errors.asunto ? "contacto-asunto-error" : undefined}
                className={`${claseInput} ${bordeCampo("asunto")}`}
                {...register("asunto", {
                  required: "El asunto es obligatorio",
                  validate: largoSinEspacios(4, 120, "El asunto"),
                })}
              />
              {errors.asunto && (
                <p id="contacto-asunto-error" className="text-red-600 text-xs mt-1">
                  {errors.asunto.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contacto-mensaje" className="block text-sm font-medium text-stone-700 mb-1">
                Mensaje*
              </label>
              <textarea
                id="contacto-mensaje"
                rows={5}
                maxLength={1000}
                placeholder="Contanos en qué podemos ayudarte..."
                aria-invalid={errors.mensaje ? "true" : "false"}
                aria-describedby={errors.mensaje ? "contacto-mensaje-error" : undefined}
                className={`${claseInput} ${bordeCampo("mensaje")} resize-y`}
                {...register("mensaje", {
                  required: "El mensaje es obligatorio",
                  validate: largoSinEspacios(10, 1000, "El mensaje"),
                })}
              />
              {errors.mensaje && (
                <p id="contacto-mensaje-error" className="text-red-600 text-xs mt-1">
                  {errors.mensaje.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex items-center justify-center gap-2 bg-emerald-deep hover:bg-obsidian disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {enviando ? "Enviando mensaje..." : "Enviar Consulta"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contacto;
