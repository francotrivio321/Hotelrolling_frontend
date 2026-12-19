import axios from "axios";

// En Vercel se usa "/api" (proxy en vercel.json) para que la cookie JWT sea del mismo
// dominio (first-party) y funcione en Safari, iPhone, Brave y ventanas de incógnito.
const esDespliegueVercel =
  typeof window !== "undefined" && window.location.hostname.endsWith(".vercel.app");

const API_BASE = esDespliegueVercel
  ? "/api"
  : import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 15000,
});

const MENSAJES_POR_DEFECTO = {
  400: {
    titulo: "Solicitud inválida (400)",
    mensaje: "Algunos datos ingresados no cumplen con el formato requerido.",
    solucion: "Revisa los campos del formulario y corrige los errores señalados.",
  },
  401: {
    titulo: "Sesión requerida (401)",
    mensaje: "No estás autenticado o tu sesión expiró.",
    solucion: "Inicia sesión nuevamente con tu correo electrónico y contraseña.",
  },
  403: {
    titulo: "Acceso denegado (403)",
    mensaje: "No tienes permisos para realizar esta acción.",
    solucion: "Verifica el rol y estado de tu cuenta o contacta al administrador.",
  },
  404: {
    titulo: "Recurso no encontrado (404)",
    mensaje: "El recurso que buscas no existe o fue eliminado.",
    solucion: "Comprueba la dirección o vuelve al catálogo principal.",
  },
  409: {
    titulo: "Conflicto de datos (409)",
    mensaje: "Ya existe un registro en conflicto con la operación solicitada.",
    solucion: "Elige otros valores o fechas disponibles e intenta nuevamente.",
  },
  500: {
    titulo: "Error interno del servidor (500)",
    mensaje: "Ocurrió un inconveniente inesperado al procesar tu solicitud.",
    solucion: "Espera unos segundos y vuelve a intentarlo.",
  },
};

// El backend puede enviar cada detalle como texto o como { campo, mensaje }
const normalizarDetalles = (detalles) =>
  Array.isArray(detalles)
    ? detalles.map((item) => (typeof item === "string" ? { mensaje: item } : item))
    : [];

// "status" y "errores" son alias de "codigo" y "detalles" para usar en las vistas
const armarError = ({ codigo, titulo, mensaje, solucion, detalles = [] }) => ({
  codigo,
  status: codigo,
  titulo,
  mensaje,
  solucion,
  detalles,
  errores: detalles,
});

/**
 * Convierte un error de Axios al formato del contrato:
 * { codigo, titulo, mensaje, solucion, detalles }.
 * Si el backend no envía algún campo, usa el texto por defecto de ese código.
 */
export const extraerErrorHttp = (error) => {
  if (!error?.response) {
    return armarError({
      codigo: 0,
      titulo: "Sin conexión con el servidor",
      mensaje: "No pudimos comunicarnos con el servidor del hotel.",
      solucion:
        "Verifica que el backend esté en ejecución y que tengas conexión a internet.",
    });
  }

  const { status, data } = error.response;
  const porDefecto = MENSAJES_POR_DEFECTO[status] || {
    titulo: `Error HTTP ${status}`,
    mensaje: "No se pudo completar la operación.",
    solucion: "Revisa los datos e intenta nuevamente.",
  };

  return armarError({
    codigo: Number(data?.codigo) || status,
    titulo: data?.titulo || porDefecto.titulo,
    mensaje: data?.mensaje || porDefecto.mensaje,
    solucion: data?.solucion || porDefecto.solucion,
    detalles: normalizarDetalles(data?.detalles),
  });
};
