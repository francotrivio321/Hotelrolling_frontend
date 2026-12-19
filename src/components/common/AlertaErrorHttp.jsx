import { AlertTriangle, HelpCircle } from "lucide-react";

/**
 * Muestra un error con el formato de extraerErrorHttp (helpers/api.js):
 * código HTTP, qué pasó, cómo solucionarlo y, si hay, la lista de campos con error.
 */
const AlertaErrorHttp = ({ error }) => {
  if (!error) return null;

  const detalles = Array.isArray(error.detalles) ? error.detalles : [];

  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50/90 p-4 text-left space-y-2">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
        <div className="space-y-1 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-sm text-red-900">{error.titulo || "Ocurrió un error"}</span>
            {error.codigo > 0 && (
              <span className="text-xs font-mono bg-red-100 text-red-800 px-2 py-0.5 rounded-full border border-red-200">
                HTTP {error.codigo}
              </span>
            )}
          </div>

          <p className="text-sm text-red-800">{error.mensaje}</p>

          {detalles.length > 0 && (
            <ul className="list-disc list-inside text-xs text-red-700 pt-1 space-y-0.5">
              {detalles.map((item, indice) => (
                <li key={`${item.campo ?? "dato"}-${indice}`}>{item.mensaje}</li>
              ))}
            </ul>
          )}

          {error.solucion && (
            <p className="text-xs text-stone-700 flex items-start gap-1.5 pt-1">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-deep shrink-0 mt-0.5" />
              <span>
                <strong>Cómo solucionarlo:</strong> {error.solucion}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertaErrorHttp;
