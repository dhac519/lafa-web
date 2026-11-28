import { useState } from 'react';
import { Package, Plus, Eye, Pencil, Receipt, Trash2 } from 'lucide-react';
import ProductFormModal from './ProductFormModal';
import ProductDetailModal from './ProductDetailModal';
import RestockModal from './RestockModal';

export default function ProductSection({
  notebooks,
  products,
  isAdmin,
  onSaveProduct,
  onToggleProduct,
  onRestockProduct,
}) {
  const [formProduct, setFormProduct] = useState(undefined); // undefined = cerrado, null = crear, obj = editar
  const [detailProduct, setDetailProduct] = useState(null);
  const [restockProduct, setRestockProduct] = useState(null);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-lg text-slate-800">Catálogo de Productos y Control de Stock</h2>
        </div>

        {isAdmin && (
          <button
            onClick={() => setFormProduct(null)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Nuevo Producto
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
            <tr>
              <th className="py-2.5 px-3">Cuaderno</th>
              <th className="py-2.5 px-3">Producto</th>
              <th className="py-2.5 px-3">Unidad</th>
              <th className="py-2.5 px-3">P. Compra</th>
              <th className="py-2.5 px-3">P. Venta</th>
              <th className="py-2.5 px-3">Stock</th>
              <th className="py-2.5 px-3">Vence</th>
              <th className="py-2.5 px-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 font-medium text-indigo-600">{p.notebookName}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-800">{p.name}</td>
                <td className="py-2.5 px-3 text-slate-500">{p.unit}</td>
                <td className="py-2.5 px-3 text-slate-500">
                  {p.costPrice != null ? `S/ ${Number(p.costPrice).toFixed(2)}` : '—'}
                </td>
                <td className="py-2.5 px-3 font-bold">S/ {Number(p.salePrice).toFixed(2)}</td>
                <td className="py-2.5 px-3">
                  {p.trackStock ? (
                    <span
                      className={`font-semibold ${
                        Number(p.stock) <= Number(p.minStock) ? 'text-amber-600' : 'text-slate-800'
                      }`}
                    >
                      {p.stock}
                    </span>
                  ) : (
                    <span className="text-slate-400">Sin control</span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-slate-500">{p.expirationDate || '—'}</td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => setDetailProduct(p)}
                      title="Ver Detalle"
                      className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => setRestockProduct(p)}
                          title="Reponer Stock / Ingresar Boleta"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setFormProduct(p)}
                          title="Editar Producto"
                          className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onToggleProduct(p)}
                          title="Desactivar Producto"
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan="8" className="py-8 text-center text-slate-400">
                  No hay productos registrados todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {formProduct !== undefined && (
        <ProductFormModal
          notebooks={notebooks}
          product={formProduct}
          onClose={() => setFormProduct(undefined)}
          onSave={onSaveProduct}
        />
      )}

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
        />
      )}

      {restockProduct && (
        <RestockModal
          product={restockProduct}
          onClose={() => setRestockProduct(null)}
          onRestock={onRestockProduct}
        />
      )}
    </div>
  );
}
