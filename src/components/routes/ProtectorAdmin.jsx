import { Navigate, Outlet } from "react-router-dom";

const ProtectorAdmin = ({ usuarioLogueado }) => {
  if (!usuarioLogueado || usuarioLogueado.rol !== "admin") {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default ProtectorAdmin;
