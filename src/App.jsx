import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { obtenerPerfil } from "./helpers/queries";
import Menu from "./components/common/Menu";
import Footer from "./components/common/Footer";
import Spinner from "./components/common/Spinner";
import ProtectorAdmin from "./components/routes/ProtectorAdmin";
import ProtectorUsuario from "./components/routes/ProtectorUsuario";
import Inicio from "./components/pages/Inicio";
import CatalogoHabitaciones from "./components/pages/CatalogoHabitaciones";
import DetalleHabitacion from "./components/pages/DetalleHabitacion";
import Galeria from "./components/pages/Galeria";
import QuienesSomos from "./components/pages/QuienesSomos";
import Contacto from "./components/pages/Contacto";
import Login from "./components/pages/Login";
import Registro from "./components/pages/Registro";
import VerificarCuenta from "./components/pages/VerificarCuenta";
import MisReservas from "./components/pages/MisReservas";
import Administrador from "./components/pages/Administrador";
import FormularioHabitacion from "./components/pages/habitacion/FormularioHabitacion";
import Error404 from "./components/pages/Error404";

// Restaura el scroll al inicio en cada cambio de ruta (desktop y mobile)
const ScrollAlInicio = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

function App() {
  const [usuarioLogueado, setUsuarioLogueado] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    const hidratarSesion = async () => {
      try {
        const { data } = await obtenerPerfil();
        setUsuarioLogueado(data.usuario || null);
      } catch {
        setUsuarioLogueado(null);
      } finally {
        setCargandoSesion(false);
      }
    };
    hidratarSesion();
  }, []);

  if (cargandoSesion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]">
        <Spinner texto="Cargando Rolling Grand Hotel..." />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ScrollAlInicio />
      <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
        <Menu
          usuarioLogueado={usuarioLogueado}
          setUsuarioLogueado={setUsuarioLogueado}
        />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/habitaciones" element={<CatalogoHabitaciones />} />
            <Route
              path="/habitaciones/:id"
              element={<DetalleHabitacion usuarioLogueado={usuarioLogueado} />}
            />
            <Route path="/galeria" element={<Galeria />} />
            <Route path="/quienes-somos" element={<QuienesSomos />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route
              path="/login"
              element={
                <Login
                  usuarioLogueado={usuarioLogueado}
                  setUsuarioLogueado={setUsuarioLogueado}
                />
              }
            />
            <Route path="/registro" element={<Registro />} />
            <Route path="/verificar-cuenta" element={<VerificarCuenta />} />

            {/* Rutas protegidas para cualquier usuario autenticado */}
            <Route element={<ProtectorUsuario usuarioLogueado={usuarioLogueado} />}>
              <Route path="/mis-reservas" element={<MisReservas />} />
            </Route>

            {/* Rutas protegidas exclusivamente para Administrador */}
            <Route
              path="/administrador"
              element={<ProtectorAdmin usuarioLogueado={usuarioLogueado} />}
            >
              <Route
                index
                element={<Administrador usuarioLogueado={usuarioLogueado} />}
              />
              <Route
                path="habitaciones/crear"
                element={
                  <FormularioHabitacion titulo="Agregar nueva habitación" />
                }
              />
              <Route
                path="habitaciones/editar/:id"
                element={<FormularioHabitacion titulo="Editar habitación" />}
              />
            </Route>

            {/* Error 404 (consume respuesta 404 del backend) */}
            <Route path="*" element={<Error404 />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
