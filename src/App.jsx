import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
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
import Administrador from "./components/pages/Administrador";
import Error404 from "./components/pages/Error404";

// Marcador temporal para vistas pendientes hasta integrar sus respectivas cards
const VistaPendiente = ({ titulo }) => (
  <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-3">
    <h1 className="text-3xl font-serif font-semibold text-emerald-deep">
      {titulo}
    </h1>
    <p className="text-sm text-stone-600">
      Sección habilitada en el enrutador principal de Rolling Grand Hotel.
    </p>
  </section>
);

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
              element={<Login setUsuarioLogueado={setUsuarioLogueado} />}
            />
            <Route path="/registro" element={<Registro />} />
            <Route path="/verificar-cuenta" element={<VerificarCuenta />} />

            {/* Rutas protegidas para cualquier usuario autenticado */}
            <Route element={<ProtectorUsuario usuarioLogueado={usuarioLogueado} />}>
              <Route
                path="/mis-reservas"
                element={<VistaPendiente titulo="Mis Reservas" />}
              />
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
                element={<VistaPendiente titulo="Agregar nueva habitación" />}
              />
              <Route
                path="habitaciones/editar/:id"
                element={<VistaPendiente titulo="Editar habitación" />}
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
