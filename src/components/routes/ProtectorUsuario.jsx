import { Navigate, Outlet } from "react-router-dom";

const ProtectorUsuario = ({ usuarioLogueado }) => {
  if (!usuarioLogueado) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export default ProtectorUsuario;
