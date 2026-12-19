import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { loginUsuario } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const Login = ({ usuarioLogueado, setUsuarioLogueado }) => {
  const [mostrarClave, setMostrarClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorHttp, setErrorHttp] = useState(null);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // Si el usuario ya tiene sesión activa, redirige fuera del login (sin cortar el Swal al loguearse)
  if (usuarioLogueado && !enviando) {
    return (
      <Navigate
        to={usuarioLogueado.rol === "admin" ? "/administrador" : "/habitaciones"}
        replace
      />
    );
  }

  // Envía credenciales al backend; el JWT llega guardado en una cookie httpOnly
  const onSubmit = async (credenciales) => {
    try {
      setEnviando(true);
      setErrorHttp(null);
      const { data } = await loginUsuario(credenciales);
      setUsuarioLogueado(data.usuario);

      await Swal.fire({
        title: "¡Bienvenido/a!",
        text: data.mensaje,
        icon: "success",
        timer: 1600,
        showConfirmButton: false,
      });
      navigate(
        data.usuario.rol === "admin" ? "/administrador" : "/habitaciones"
      );
    } catch (error) {
      setErrorHttp(extraerErrorHttp(error));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-stone-200 p-7 sm:p-9 shadow-sm">
        <div className="text-center mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8860B] mb-2">
            Acceso de Huéspedes
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Iniciar Sesión
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Ingresa con tu correo electrónico y contraseña
          </p>
        </div>

        {errorHttp && (
          <div className="mb-5">
            <AlertaErrorHttp error={errorHttp} />
            {(errorHttp.codigo ?? errorHttp.status) === 403 &&
              errorHttp.mensaje?.toLowerCase().includes("verificada") && (
                <Link
                  to="/verificar-cuenta"
                  className="block text-center text-xs font-semibold text-[#1B3B36] underline mt-2"
                >
                  Ir a verificar mi cuenta
                </Link>
              )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Correo electrónico*
            </label>
            <input
              id="login-email"
              type="email"
              maxLength={120}
              autoComplete="email"
              placeholder="ejemplo@correo.com"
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
              htmlFor="login-password"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Contraseña*
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={mostrarClave ? "text" : "password"}
                maxLength={18}
                autoComplete="current-password"
                placeholder="Tu contraseña"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
                {...register("password", {
                  required: "Debes ingresar tu contraseña",
                  minLength: { value: 8, message: "Mínimo 8 caracteres" },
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
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#1B3B36] hover:bg-[#142c28] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />{" "}
            {enviando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p className="text-center text-sm text-stone-600 mt-6">
          ¿Todavía no tienes cuenta?{" "}
          <Link
            to="/registro"
            className="font-semibold text-[#1B3B36] hover:text-[#B8860B]"
          >
            Regístrate aquí
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
