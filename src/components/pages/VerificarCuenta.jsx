import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { ShieldCheck } from "lucide-react";
import { reenviarCodigo, verificarCuenta } from "../../helpers/queries";
import { extraerErrorHttp } from "../../helpers/api";
import { REGEX_EMAIL } from "../../helpers/validaciones";
import AlertaErrorHttp from "../common/AlertaErrorHttp";

const VerificarCuenta = () => {
  const [searchParams] = useSearchParams();
  const [enviando, setEnviando] = useState(false);
  const [errorHttp, setErrorHttp] = useState(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: { email: searchParams.get("email") || "", codigo: "" },
  });

  const onSubmit = async ({ email, codigo }) => {
    try {
      setEnviando(true);
      setErrorHttp(null);
      const { data } = await verificarCuenta(email, codigo);
      await Swal.fire({
        title: "Cuenta verificada",
        text: data.mensaje,
        icon: "success",
        confirmButtonColor: "#1B3B36",
      });
      navigate("/login");
    } catch (error) {
      setErrorHttp(extraerErrorHttp(error));
    } finally {
      setEnviando(false);
    }
  };

  const handleReenviar = async () => {
    const email = getValues("email");
    if (!email || !REGEX_EMAIL.test(email)) {
      setErrorHttp({
        codigo: 400,
        status: 400,
        titulo: "Correo requerido",
        mensaje: "Ingresa un correo válido para reenviar el código.",
        solucion: "Completa el campo de correo y vuelve a intentar.",
      });
      return;
    }
    try {
      setErrorHttp(null);
      const { data } = await reenviarCodigo(email);
      Swal.fire({
        title: "Código enviado",
        text: data.mensaje,
        icon: "info",
        confirmButtonColor: "#1B3B36",
      });
    } catch (error) {
      setErrorHttp(extraerErrorHttp(error));
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#1B3B36]/10 text-[#1B3B36] flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Verificar Cuenta
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Ingresa el código de 6 dígitos enviado a tu correo electrónico
          </p>
        </div>

        {errorHttp && (
          <div className="mb-4">
            <AlertaErrorHttp error={errorHttp} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="ver-email"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Correo electrónico*
            </label>
            <input
              id="ver-email"
              type="email"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("email", {
                required: "El correo electrónico es obligatorio",
                pattern: { value: REGEX_EMAIL, message: "Correo inválido" },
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
              htmlFor="ver-codigo"
              className="block text-sm font-medium text-stone-700 mb-1"
            >
              Código de verificación (6 dígitos)*
            </label>
            <input
              id="ver-codigo"
              type="text"
              maxLength={6}
              placeholder="123456"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm tracking-[0.3em] font-mono text-center focus:outline-none focus:ring-2 focus:ring-[#1B3B36]"
              {...register("codigo", {
                required: "El código es obligatorio",
                minLength: { value: 6, message: "Debe tener 6 dígitos" },
                maxLength: { value: 6, message: "Debe tener 6 dígitos" },
              })}
            />
            {errors.codigo && (
              <p className="text-red-600 text-xs mt-1">
                {errors.codigo.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full bg-[#1B3B36] hover:bg-[#142c28] disabled:opacity-60 text-white font-semibold py-3 rounded-xl cursor-pointer transition-colors"
          >
            {enviando ? "Verificando..." : "Confirmar Código"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleReenviar}
          className="w-full mt-4 text-xs font-semibold text-[#1B3B36] hover:text-[#B8860B] cursor-pointer"
        >
          ¿No recibiste el código? Solicitar uno nuevo
        </button>
      </div>
    </section>
  );
};

export default VerificarCuenta;
