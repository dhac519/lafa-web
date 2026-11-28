import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';

export default function ProductSection({ notebooks, products, isAdmin, onCreateProduct }) {
  const [form, setForm] = useState({
    notebookId: '',
    name: '',
    barcode: '',
    unit: 'UNIT',
    costPrice: '',
    salePrice: '',
    stock: '0',
    minStock: '5',
    trackStock: true,
    expirationDate: '',
    notes: '',
  });

  useEffect(() => {
    if (notebooks.length > 0 && !form.notebookId) {
      setForm((prev) => ({ ...prev, notebookId: String(notebooks[0].id) }));
    }
  }, [notebooks]);

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCreateProduct({
      notebookId: Number(form.notebookId),
      name: form.name,
      barcode: form.barcode || null,
      unit: form.unit,
      costPrice: form.costPrice ? Number(form.costPrice) : null,
      salePrice: Number(form.salePrice),
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      trackStock: form.trackStock,
      expirationDate: form.expirationDate || null,
      notes: form.notes || null,
    });
    if (ok) {
      setForm((prev) => ({
        ...prev,
        name: '',
        barcode: '',
        costPrice: '',
        salePrice: '',
        stock: '0',
        expirationDate: '',
        notes: '',
      }));
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Package className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg text-slate-800">Catálogo de Productos y Servicios</h2>
      </div>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <select
            required
            value={form.notebookId}
            onChange={(e) => setForm({ ...form, notebookId: e.target.value })}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          >
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>{nb.name}</option>
            ))}
          </select>

          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nombre del producto"
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />

          <select
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          >
            <option value="UNIT">Unidad (UNIT)</option>
            <option value="KG">Kilos (KG)</option>
            <option value="PACK">Paquete / Caja (PACK)</option>
            <option value="SERVICE">Servicio / Copia (SERVICE)</option>
          </select>

          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={form.salePrice}
            onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
            placeholder="Precio Venta S/"
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />

          <input
            type="number"
            step="0.01"
            min="0"
            value={form.costPrice}
            onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
            placeholder="Precio Compra S/ (opc.)"
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />

          <input
            type="number"
            step="0.001"
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            placeholder="Stock inicial"
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />

          <input
            type="date"
            value={form.expirationDate}
            onChange={(e) => setForm({ ...form, expirationDate: e.target.value })}
            title="Fecha de caducidad (opcional)"
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.trackStock}
                onChange={(e) => setForm({ ...form, trackStock: e.target.checked })}
              />
              Controlar stock
            </label>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              Guardar
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
            <tr>
              <th className="py-2.5 px-3">Cuaderno</th>
              <th className="py-2.5 px-3">Producto</th>
              <th className="py-2.5 px-3">Unidad</th>
              <th className="py-2.5 px-3">Precio Venta</th>
              <th className="py-2.5 px-3">Stock</th>
              <th className="py-2.5 px-3">Vence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 font-medium text-indigo-600">{p.notebookName}</td>
                <td className="py-2.5 px-3 font-semibold text-slate-800">{p.name}</td>
                <td className="py-2.5 px-3 text-slate-500">{p.unit}</td>
                <td className="py-2.5 px-3 font-bold">S/ {Number(p.salePrice).toFixed(2)}</td>
                <td className="py-2.5 px-3">
                  {p.trackStock ? `${p.stock}` : <span className="text-slate-400">Sin control</span>}
                </td>
                <td className="py-2.5 px-3 text-slate-500">{p.expirationDate || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
