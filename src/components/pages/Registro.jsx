import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Check, Eye, EyeOff, UserPlus, X } from "lucide-react";
import { registrarUsuario } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { REGEX_EMAIL, REGEX_PASSWORD } from "../../helpers/validaciones";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const Registro = () => {
  const [mostrarClave, setMostrarClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorHttp, setErrorHttp] = useState(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm();
  const passwordActual = watch("password", "");

  // Checklist en vivo de los 5 requisitos de contraseña segura
  const reglasClave = [
    {
      texto: "Entre 8 y 18 caracteres",
      ok: passwordActual.length >= 8 && passwordActual.length <= 18,
    },
    {
      texto: "Al menos una letra minúscula",
      ok: /[a-z]/.test(passwordActual),
    },
    {
      texto: "Al menos una letra mayúscula",
      ok: /[A-Z]/.test(passwordActual),
    },
    { texto: "Al menos un número", ok: /\d/.test(passwordActual) },
    {
      texto: "Al menos un símbolo (!@#$...)",
      ok: /[\W_]/.test(passwordActual),
    },
  ];

  const onSubmit = async (datos) => {
    try {
      setEnviando(true);
      setErrorHttp(null);
      const { data } = await registrarUsuario({
        nombre: datos.nombre,
        email: datos.email,
        telefono: datos.telefono,
        password: datos.password,
      });

      await Swal.fire({
        title: "¡Registro exitoso!",
        text: data.mensaje,
        icon: "success",
        confirmButtonColor: "#1B3B36",
      });
      reset();
      navigate(
        data.requiereVerificacion
          ? `/verificar-cuenta?email=${encodeURIComponent(datos.email)}`
          : "/login"
      );
    } catch (error) {
      setErrorHttp(extraerErrorHttp(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-stone-200 p-7 sm:p-9 shadow-sm">
        <div className="text-center mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-2">
            Nuevo Huésped
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Crear Cuenta
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Regístrate para reservar habitaciones y administrar tus estadías
          </p>
        </div>

        {errorHttp && (
          <div className="mb-5">
            <AlertaErrorHttp error={errorHttp} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="reg-nombre"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Nombre completo*
            </label>
            <input
              id="reg-nombre"
              type="text"
              maxLength={100}
              placeholder="Ej: Sofía Martínez"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("nombre", {
                required: "El nombre completo es obligatorio",
                minLength: { value: 3, message: "Mínimo 3 caracteres" },
                maxLength: { value: 100, message: "Máximo 100 caracteres" },
              })}
            />
            {errors.nombre && (
              <p className="text-red-600 text-xs mt-1">
                {errors.nombre.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Correo electrónico*
            </label>
            <input
              id="reg-email"
              type="email"
              maxLength={120}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: {
                  value: REGEX_EMAIL,
                  message: "Correo electrónico inválido",
                },
              })}
            />
            {errors.email && (
              <p className="text-red-600 text-xs mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-telefono"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Teléfono (opcional)
            </label>
            <input
              id="reg-telefono"
              type="tel"
              maxLength={30}
              placeholder="Ej: +54 381 555-0199"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("telefono", {
                maxLength: { value: 30, message: "Máximo 30 caracteres" },
              })}
            />
            {errors.telefono && (
              <p className="text-red-600 text-xs mt-1">
                {errors.telefono.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={mostrarClave ? "text" : "password"}
                maxLength={18}
                placeholder="Mínimo 8 caracteres seguros"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("password", {
                  required: "La contraseña es obligatoria",
                  pattern: {
                    value: REGEX_PASSWORD,
                    message:
                      "Debe tener 8-18 caracteres, mayúscula, minúscula, número y símbolo",
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setMostrarClave((p) => !p)}
                aria-label="Mostrar u ocultar contraseña"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                {mostrarClave ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-600 text-xs mt-1">
                {errors.password.message}
              </p>
            )}

            <ul className="mt-2.5 bg-stone-50 border border-stone-200 rounded-xl p-3 space-y-1 text-xs">
              {reglasClave.map((r) => (
                <li
                  key={r.texto}
                  className={`flex items-center gap-1.5 ${
                    r.ok ? "text-emerald-700 font-medium" : "text-stone-500"
                  }`}
                >
                  {r.ok ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}{" "}
                  <span>{r.texto}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label
              htmlFor="reg-confirmar"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Confirmar contraseña*
            </label>
            <input
              id="reg-confirmar"
              type={mostrarClave ? "text" : "password"}
              maxLength={18}
              placeholder="Repite tu contraseña"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("confirmarPassword", {
                required: "Debes confirmar tu contraseña",
                validate: (val) =>
                  val === passwordActual || "Las contraseñas no coinciden",
              })}
            />
            {errors.confirmarPassword && (
              <p className="text-red-600 text-xs mt-1">
                {errors.confirmarPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#1B3B36] hover:bg-[#142c28] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />{" "}
            {enviando ? "Creando cuenta..." : "Registrarse"}
          </button>
        </form>

        <p className="text-center text-sm text-stone-600 mt-6">
          ¿Ya tienes una cuenta?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#1B3B36] hover:text-[#B8860B]"
          >
            Inicia sesión
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Registro;
