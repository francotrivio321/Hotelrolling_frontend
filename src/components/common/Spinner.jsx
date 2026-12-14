const Spinner = ({ texto = "Cargando..." }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3" role="status" aria-live="polite">
    <div className="w-10 h-10 rounded-full border-4 border-stone-200 border-t-emerald-deep animate-spin" />
    <p className="text-sm font-medium text-stone-600">{texto}</p>
  </div>
);

export default Spinner;
