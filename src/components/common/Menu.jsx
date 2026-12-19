import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Building2,
  CalendarCheck,
  LogOut,
  Menu as MenuIcon,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { logoutUsuario } from "../../helpers/queries";

const ENLACES_PUBLICOS = [
  { to: "/", label: "Inicio", end: true },
  { to: "/habitaciones", label: "Habitaciones" },
  { to: "/galeria", label: "Galería" },
  { to: "/quienes-somos", label: "Quiénes Somos" },
  { to: "/contacto", label: "Contacto" },
];

const claseLink = ({ isActive }) =>
  `text-sm font-medium tracking-wide transition-colors duration-200 ${
    isActive ? "text-gold font-semibold" : "text-stone-700 hover:text-emerald-deep"
  }`;

const claseAdmin = ({ isActive }) =>
  `inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full transition-colors ${
    isActive
      ? "bg-emerald-deep text-gold-light"
      : "bg-amber-50 text-emerald-deep border border-amber-200 hover:bg-amber-100"
  }`;

const Menu = ({ usuarioLogueado, setUsuarioLogueado }) => {
  const [abierto, setAbierto] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // El menú mobile se cierra al cambiar de página o al presionar Escape
  useEffect(() => setAbierto(false), [pathname]);

  useEffect(() => {
    if (!abierto) return undefined;
    const cerrarConEscape = (e) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, [abierto]);

  const cerrarSesion = async () => {
    try {
      await logoutUsuario();
    } catch {
      // Aunque el servidor no responda, la sesión local se limpia igual
    } finally {
      setUsuarioLogueado(null);
      setAbierto(false);
      Swal.fire({
        title: "Sesión cerrada",
        text: "Saliste de tu cuenta correctamente.",
        icon: "info",
        confirmButtonColor: "#1b3b36",
      });
      navigate("/");
    }
  };

  const esCliente = usuarioLogueado?.rol === "cliente";
  const esAdmin = usuarioLogueado?.rol === "admin";

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-stone-200/80">
      <nav
        aria-label="Navegación principal"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between"
      >
        <Link to="/" className="flex items-center gap-3 group">
          <span className="w-10 h-10 rounded-full bg-emerald-deep text-gold-light flex items-center justify-center shadow-sm group-hover:bg-[#142c28] transition-colors">
            <Building2 className="w-5 h-5" />
          </span>
          <span className="leading-tight">
            <span className="font-display text-xl font-bold text-obsidian tracking-tight block">
              Rolling Grand
            </span>
            <span className="text-[11px] uppercase tracking-[0.22em] text-gold font-semibold">
              Boutique Hotel
            </span>
          </span>
        </Link>

        {/* Enlaces desktop */}
        <ul className="hidden lg:flex items-center gap-5 xl:gap-7">
          {ENLACES_PUBLICOS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={claseLink}>
                {link.label}
              </NavLink>
            </li>
          ))}
          {esCliente && (
            <li>
              <NavLink to="/mis-reservas" className={claseLink}>
                Mis Reservas
              </NavLink>
            </li>
          )}
          {esAdmin && (
            <li>
              <NavLink to="/administrador" className={claseAdmin}>
                <ShieldCheck className="w-4 h-4" /> Administración
              </NavLink>
            </li>
          )}
        </ul>

        {/* Sesión desktop */}
        <div className="hidden lg:flex items-center gap-3">
          {!usuarioLogueado ? (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-stone-700 hover:text-obsidian px-4 py-2 rounded-lg transition-colors"
              >
                Iniciar Sesión
              </Link>
              <Link
                to="/registro"
                className="text-sm font-semibold bg-emerald-deep hover:bg-[#142c28] text-white px-5 py-2.5 rounded-lg shadow-sm transition-colors"
              >
                Registrarse
              </Link>
            </>
          ) : (
            <>
              <span
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200"
                title={usuarioLogueado.nombre}
              >
                <User className="w-4 h-4 text-gold shrink-0" />
                <span className="text-sm font-medium text-stone-800 max-w-[160px] xl:max-w-[240px] truncate">
                  {usuarioLogueado.nombre}
                </span>
              </span>
              <button
                type="button"
                onClick={cerrarSesion}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Salir
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAbierto((previo) => !previo)}
          className="lg:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-200/70 transition-colors cursor-pointer"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={abierto}
          aria-controls="menu-mobile"
        >
          {abierto ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
        </button>
      </nav>

      {/* Menú mobile */}
      {abierto && (
        <div
          id="menu-mobile"
          className="lg:hidden bg-ivory border-t border-stone-200 px-4 py-5 space-y-3 shadow-lg"
        >
          <div className="flex flex-col space-y-2.5">
            {ENLACES_PUBLICOS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={claseLink}>
                {link.label}
              </NavLink>
            ))}
            {esCliente && (
              <NavLink
                to="/mis-reservas"
                className={(estado) => `inline-flex items-center gap-2 ${claseLink(estado)}`}
              >
                <CalendarCheck className="w-4 h-4" /> Mis Reservas
              </NavLink>
            )}
            {esAdmin && (
              <NavLink
                to="/administrador"
                className={(estado) => `inline-flex items-center gap-2 ${claseLink(estado)}`}
              >
                <ShieldCheck className="w-4 h-4" /> Panel de Administración
              </NavLink>
            )}
          </div>

          <div className="pt-4 border-t border-stone-200 flex flex-col gap-2">
            {!usuarioLogueado ? (
              <>
                <Link
                  to="/login"
                  className="w-full text-center text-sm font-medium border border-stone-300 text-stone-800 py-2.5 rounded-lg"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  className="w-full text-center text-sm font-semibold bg-emerald-deep text-white py-2.5 rounded-lg"
                >
                  Crear Cuenta
                </Link>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-stone-800 leading-snug">
                  {usuarioLogueado.nombre}{" "}
                  <span className="text-xs text-stone-500">({usuarioLogueado.rol})</span>
                </span>
                <button
                  type="button"
                  onClick={cerrarSesion}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 px-3 py-1.5 rounded-lg bg-red-50 cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Menu;
