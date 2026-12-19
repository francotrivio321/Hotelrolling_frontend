import { api } from "./api";

// --- ESTADO DE LA API ---
export const consultarEstadoApi = () => api.get("/health");

// --- USUARIOS Y AUTENTICACIÓN ---
export const registrarUsuario = (datos) => api.post("/usuarios/registro", datos);

export const verificarCuenta = (email, codigo) =>
  api.post("/usuarios/verificar", { email, codigo });

export const reenviarCodigo = (email) =>
  api.post("/usuarios/reenviar-codigo", { email });

export const loginUsuario = (credenciales) => api.post("/usuarios/login", credenciales);

export const logoutUsuario = () => api.post("/usuarios/logout");

export const obtenerPerfil = () => api.get("/usuarios/perfil");

export const listarUsuarios = (pagina = 1, limite = 20, termino = "") =>
  api.get("/usuarios", { params: { pagina, limite, ...(termino ? { termino } : {}) } });

export const editarUsuarioAdmin = (id, datos) => api.put(`/usuarios/${id}`, datos);

export const cambiarEstadoUsuario = (id, estado) =>
  api.patch(`/usuarios/${id}/estado`, { estado });

export const borrarUsuario = (id) => api.delete(`/usuarios/${id}`);

// --- HABITACIONES ---
export const listarHabitaciones = (filtros = {}) =>
  api.get("/habitaciones", { params: filtros });

export const buscarHabitacionPorId = (id) => api.get(`/habitaciones/${id}`);

const armarFormDataHabitacion = (datos) => {
  const formData = new FormData();
  formData.append("numero", datos.numero);
  formData.append("nombre", datos.nombre);
  formData.append("tipo", datos.tipo);
  formData.append("precio", datos.precio);
  formData.append("capacidad", datos.capacidad);
  formData.append("descripcion", datos.descripcion);
  formData.append("disponible", String(datos.disponible ?? true));
  formData.append("fechaInicioDisponible", datos.fechaInicioDisponible);
  formData.append("fechaFinDisponible", datos.fechaFinDisponible);

  if (Array.isArray(datos.servicios)) {
    formData.append("servicios", JSON.stringify(datos.servicios));
  }

  if (datos.imagen?.[0]) {
    formData.append("imagen", datos.imagen[0]);
  } else if (datos.imagenUrl?.trim()) {
    formData.append("imagenUrl", datos.imagenUrl.trim());
  }

  return formData;
};

export const crearHabitacion = (datos) =>
  api.post("/habitaciones", armarFormDataHabitacion(datos));

export const editarHabitacion = (id, datos) =>
  api.put(`/habitaciones/${id}`, armarFormDataHabitacion(datos));

export const borrarHabitacion = (id) => api.delete(`/habitaciones/${id}`);

// --- RESERVAS ---
export const crearReserva = (datos) => api.post("/reservas", datos);

export const obtenerMisReservas = () => api.get("/reservas/mis-reservas");

export const listarReservasAdmin = (filtros = {}) =>
  api.get("/reservas", { params: filtros });

export const actualizarEstadoReserva = (id, estado) =>
  api.patch(`/reservas/${id}/estado`, { estado });

export const eliminarReserva = (id) => api.delete(`/reservas/${id}`);

// --- PAGOS (Mercado Pago Checkout Pro) ---
// Devuelve { urlPago } para redirigir al cliente a Mercado Pago
export const iniciarPagoReserva = (id) => api.post(`/reservas/${id}/pago`);

// El backend consulta el pago en Mercado Pago; pagoId es opcional (llega en la URL de retorno)
export const verificarPagoReserva = (id, pagoId) =>
  api.post(`/reservas/${id}/pago/verificar`, pagoId ? { pagoId } : {});

// --- CONTACTO ---
export const enviarMensajeContacto = (datos) => api.post("/contacto", datos);

export const listarMensajesContacto = () => api.get("/contacto");

// --- CONSULTA 404 AL BACKEND ---
export const consultarRutaInexistente = (ruta) =>
  api.get(`/ruta-no-encontrada/${encodeURIComponent(ruta || "404")}`);
