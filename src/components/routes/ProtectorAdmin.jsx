import { Navigate, Outlet } from "react-router-dom";

const ProtectorAdmin = ({ usuarioLogueado }) => {
  if (!usuarioLogueado) {
    return <Navigate to="/login" replace />;
  }
  if (usuarioLogueado.rol !== "admin") {
    return <Navigate to="/habitaciones" replace />;
  }
  return <Outlet />;
};

export default ProtectorAdmin;
