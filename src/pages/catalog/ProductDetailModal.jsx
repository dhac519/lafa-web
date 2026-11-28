import { X, Package, TrendingUp } from 'lucide-react';

export default function ProductDetailModal({ product, onClose }) {
  if (!product) return null;

  const cost = product.costPrice != null ? Number(product.costPrice) : null;
  const sale = Number(product.salePrice);
  const profit = cost != null ? sale - cost : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-indigo-600">{product.notebookName}</span>
              <h3 className="font-bold text-lg text-slate-900">{product.name}</h3>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Precio Venta</p>
            <p className="font-bold text-lg text-slate-900">S/ {sale.toFixed(2)}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Precio Compra</p>
            <p className="font-bold text-lg text-slate-700">
              {cost != null ? `S/ ${cost.toFixed(2)}` : 'No registrado'}
            </p>
          </div>
          {profit != null && (
            <div className="col-span-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
                <TrendingUp className="w-4 h-4" /> Ganancia unitaria estimada
              </span>
              <span className="font-bold text-emerald-700">S/ {profit.toFixed(2)}</span>
            </div>
          )}
          <div className="p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Stock Actual</p>
            <p className="font-semibold text-slate-800">
              {product.trackStock ? `${product.stock} ${product.unit}` : 'Sin control de stock'}
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Stock Mínimo</p>
            <p className="font-semibold text-slate-800">
              {product.trackStock ? `${product.minStock} ${product.unit}` : '—'}
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Código de Barras</p>
            <p className="font-semibold text-slate-800">{product.barcode || '—'}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Fecha de Vencimiento</p>
            <p className="font-semibold text-slate-800">{product.expirationDate || '—'}</p>
          </div>
          <div className="col-span-2 p-3 bg-slate-50 rounded-xl">
            <p className="text-xs text-slate-500">Notas / Proveedor</p>
            <p className="font-medium text-slate-800">{product.notes || 'Sin notas adicionales'}</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
