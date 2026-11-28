import { Search, Zap } from 'lucide-react';

export default function ProductGrid({
  notebooks,
  products,
  selectedNotebook,
  search,
  onSelectNotebook,
  onSearchChange,
  onOpenFreeSale,
  onAddProduct,
}) {
  return (
    <div className="lg:col-span-2 space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar producto (ej. arroz, copia, cuaderno)..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="button"
          onClick={onOpenFreeSale}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
        >
          <Zap className="w-4 h-4" /> Venta Libre (Menudeo)
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onSelectNotebook('')}
          className={`px-3 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
            selectedNotebook === ''
              ? 'bg-indigo-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Todos
        </button>
        {notebooks.map((nb) => (
          <button
            key={nb.id}
            onClick={() => onSelectNotebook(String(nb.id))}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
              selectedNotebook === String(nb.id)
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {nb.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {products.map((p) => (
          <button
            key={p.id}
            onClick={() => onAddProduct(p)}
            className="text-left p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-sm transition flex flex-col justify-between cursor-pointer"
          >
            <div>
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                {p.notebookName}
              </span>
              <h3 className="font-semibold text-slate-800 mt-2 line-clamp-2">{p.name}</h3>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <span className="text-lg font-bold text-slate-900">
                S/ {Number(p.salePrice).toFixed(2)}
              </span>
              <span className="text-xs text-slate-500">
                {p.trackStock ? `Stock: ${p.stock} ${p.unit}` : p.unit}
              </span>
            </div>
          </button>
        ))}
        {products.length === 0 && (
          <div className="col-span-full py-10 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
            No hay productos en este cuaderno todavía. Puedes usar "Venta Libre".
          </div>
        )}
      </div>
    </div>
  );
}
