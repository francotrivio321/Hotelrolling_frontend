export const REGEX_EMAIL = /^[\w.+-]+@([\w-]+\.)+[\w-]{2,6}$/;

export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,18}$/;

export const REGEX_URL_IMAGEN =
  /^(\/images\/.+\.(jpg|jpeg|png|webp|avif|svg)$|https?:\/\/((images\.unsplash\.com|images\.pexels\.com|res\.cloudinary\.com)\/.+|.+\.(jpg|jpeg|png|webp|avif|svg)(\?.*)?$))/i;

export const TIPOS_IMAGEN_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES_IMAGEN = 2 * 1024 * 1024; // 2 MB

export const TIPOS_HABITACION = [
  "Simple",
  "Doble",
  "Suite",
  "Familiar",
  "Presidencial",
];

export const SERVICIOS_DISPONIBLES = [
  "Wi-Fi de alta velocidad",
  "Desayuno buffet incluido",
  "Aire acondicionado",
  "Smart TV 55\"",
  "Balcón privado",
  "Minibar",
  "Bañera de hidromasaje",
  "Acceso al Spa y piscina",
  "Estacionamiento cubierto",
  "Conserjería 24 hs",
];

export const hoyISO = () => {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = String(hoy.getMonth() + 1).padStart(2, "0");
  const d = String(hoy.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const formatearPrecio = (monto) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(Number(monto) || 0);

export const formatearFecha = (fechaIso) => {
  if (!fechaIso) return "—";
  return new Date(fechaIso).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const aInputDate = (fechaIso) => {
  if (!fechaIso) return "";
  return new Date(fechaIso).toISOString().slice(0, 10);
};
