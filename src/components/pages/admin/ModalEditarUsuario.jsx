import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Save, X } from "lucide-react";
import { editarUsuarioAdmin } from "../../../helpers/queries";
import { extraerErrorHttp } from "../../../helpers/api";
import { REGEX_EMAIL } from "../../../helpers/validaciones";
import AlertaErrorHttp from "../../common/AlertaErrorHttp";

// Números, espacios y los signos habituales de un teléfono: + ( ) -
const REGEX_TELEFONO = /^[0-9+()\-\s]*$/;

// Valida el largo sin contar los espacios de los extremos (el backend hace trim antes de validar)
const largoSinEspacios = (min, max, campo) => (valor) => {
  const largo = valor.trim().length;
  if (largo < min) return `${campo} debe tener al menos ${min} caracteres`;
  if (largo > max) return `${campo} puede tener hasta ${max} caracteres`;
  return true;
};

const claseCampo = (conError) =>
  `w-full rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-deep ${
    conError ? "border-red-400" : "border-stone-300"
  }`;

/**
 * Modal del panel de administración para editar un usuario (PUT /api/usuarios/:id).
 * Props: usuario (el que se edita), esUsuarioActual (si es el admin conectado),
 * onCerrar() y onActualizado(usuarioActualizado).
 */
const ModalEditarUsuario = ({ usuario, esUsuarioActual = false, onCerrar, onActualizado }) => {
  const [guardando, setGuardando] = useState(false);
  const [errorHttp, setErrorHttp] = useState(null);
  const guardandoRef = useRef(false);
  const onCerrarRef = useRef(onCerrar);

  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      nombre: usuario.nombre || "",
      email: usuario.email || "",
      telefono: usuario.telefono || "",
      rol: usuario.rol || "cliente",
      estado: usuario.estado || "activo",
    },
  });

  // No se cierra mientras se guarda, para no perder la respuesta del servidor
  const cerrar = () => {
    if (!guardandoRef.current) onCerrar();
  };

  // Guarda la última función de cierre sin volver a montar el efecto de abajo
  useEffect(() => {
    onCerrarRef.current = onCerrar;
  }, [onCerrar]);

  // Al abrir: bloquea el scroll de la página, enfoca el nombre y cierra con Escape
  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setFocus("nombre");

    const manejarTecla = (evento) => {
      if (evento.key === "Escape" && !guardandoRef.current) onCerrarRef.current();
    };
    window.addEventListener("keydown", manejarTecla);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", manejarTecla);
    };
  }, [setFocus]);

  const onSubmit = async (datos) => {
    try {
      guardandoRef.current = true;
      setGuardando(true);
      setErrorHttp(null);
      const { data } = await editarUsuarioAdmin(usuario._id, {
        nombre: datos.nombre.trim(),
        email: datos.email.trim(),
        telefono: datos.telefono.trim(),
        // El admin conectado no puede quitarse el rol ni suspenderse: se envían esos valores fijos
        rol: esUsuarioActual ? "admin" : datos.rol,
        estado: esUsuarioActual ? "activo" : datos.estado,
      });
      guardandoRef.current = false;
      onActualizado(data.usuario);
      onCerrar();
      Swal.fire({
        title: "Usuario actualizado",
        text: data.mensaje,
        icon: "success",
        confirmButtonColor: "#1b3b36",
      });
    } catch (error) {
      setErrorHttp(extraerErrorHttp(error));
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-editar-usuario"
      onClick={cerrar}
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    >
      <div
        onClick={(evento) => evento.stopPropagation()}
        className="bg-white rounded-3xl border border-stone-200 max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 id="titulo-editar-usuario" className="font-display text-2xl font-bold text-obsidian">
            Editar usuario
          </h2>
          <button
            type="button"
            onClick={cerrar}
            disabled={guardando}
            aria-label="Cerrar"
            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorHttp && <AlertaErrorHttp error={errorHttp} />}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="editar-usuario-nombre" className="block text-sm font-medium text-stone-700 mb-1">
              Nombre completo*
            </label>
            <input
              id="editar-usuario-nombre"
              type="text"
              maxLength={100}
              autoComplete="off"
              aria-invalid={errors.nombre ? "true" : "false"}
              aria-describedby={errors.nombre ? "error-editar-nombre" : undefined}
              className={claseCampo(errors.nombre)}
              {...register("nombre", {
                required: "El nombre es obligatorio",
                validate: largoSinEspacios(3, 100, "El nombre"),
              })}
            />
            {errors.nombre && (
              <p id="error-editar-nombre" className="text-red-600 text-xs mt-1">
                {errors.nombre.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="editar-usuario-email" className="block text-sm font-medium text-stone-700 mb-1">
              Correo electrónico*
            </label>
            <input
              id="editar-usuario-email"
              type="email"
              maxLength={120}
              autoComplete="off"
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "error-editar-email" : undefined}
              className={claseCampo(errors.email)}
              {...register("email", {
                required: "El correo es obligatorio",
                validate: (valor) => REGEX_EMAIL.test(valor.trim()) || "Ingresá un correo válido",
              })}
            />
            {errors.email && (
              <p id="error-editar-email" className="text-red-600 text-xs mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="editar-usuario-telefono" className="block text-sm font-medium text-stone-700 mb-1">
              Teléfono (opcional)
            </label>
            <input
              id="editar-usuario-telefono"
              type="tel"
              maxLength={30}
              autoComplete="off"
              placeholder="Ej.: +54 381 555-0000"
              aria-invalid={errors.telefono ? "true" : "false"}
              aria-describedby={errors.telefono ? "error-editar-telefono" : undefined}
              className={claseCampo(errors.telefono)}
              {...register("telefono", {
                validate: (valor) => {
                  const limpio = valor.trim();
                  if (limpio.length > 30) return "El teléfono puede tener hasta 30 caracteres";
                  if (!REGEX_TELEFONO.test(limpio)) return "Usá solo números, espacios y + ( ) -";
                  return true;
                },
              })}
            />
            {errors.telefono && (
              <p id="error-editar-telefono" className="text-red-600 text-xs mt-1">
                {errors.telefono.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="editar-usuario-rol" className="block text-sm font-medium text-stone-700 mb-1">
                Rol*
              </label>
              <select
                id="editar-usuario-rol"
                disabled={esUsuarioActual}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white disabled:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
                {...register("rol")}
              >
                <option value="cliente">Cliente</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div>
              <label htmlFor="editar-usuario-estado" className="block text-sm font-medium text-stone-700 mb-1">
                Estado*
              </label>
              <select
                id="editar-usuario-estado"
                disabled={esUsuarioActual}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white disabled:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-deep"
                {...register("estado")}
              >
                <option value="activo">Activo</option>
                <option value="suspendido">Suspendido</option>
              </select>
            </div>
          </div>

          {esUsuarioActual && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              Es tu propia cuenta: no podés quitarte el rol de administrador ni suspenderte.
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={cerrar}
              disabled={guardando}
              className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 rounded-xl hover:bg-stone-50 cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-emerald-deep hover:bg-obsidian text-white rounded-xl cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" /> {guardando ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalEditarUsuario;
