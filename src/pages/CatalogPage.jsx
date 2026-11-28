import { useEffect, useState } from 'react';
import { BookOpen, Package, AlertTriangle, Plus } from 'lucide-react';
import { notebooksApi, productsApi } from '../services/api';

export default function CatalogPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState({ lowStockProducts: [], expiringSoonProducts: [] });
  const [error, setError] = useState('');

  // Form Cuaderno
  const [nbName, setNbName] = useState('');
  const [nbDesc, setNbDesc] = useState('');

  // Form Producto
  const [prodForm, setProdForm] = useState({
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
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [nbs, prodPage, alertData] = await Promise.all([
        notebooksApi.getAll(),
        productsApi.getAll(),
        productsApi.getAlerts(15),
      ]);
      setNotebooks(nbs);
      setProducts(prodPage.content || []);
      setAlerts(alertData);
      if (nbs.length > 0 && !prodForm.notebookId) {
        setProdForm((prev) => ({ ...prev, notebookId: String(nbs[0].id) }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateNotebook(e) {
    e.preventDefault();
    setError('');
    try {
      await notebooksApi.create({ name: nbName, description: nbDesc });
      setNbName('');
      setNbDesc('');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    setError('');
    try {
      await productsApi.create({
        notebookId: Number(prodForm.notebookId),
        name: prodForm.name,
        barcode: prodForm.barcode || null,
        unit: prodForm.unit,
        costPrice: prodForm.costPrice ? Number(prodForm.costPrice) : null,
        salePrice: Number(prodForm.salePrice),
        stock: Number(prodForm.stock),
        minStock: Number(prodForm.minStock),
        trackStock: prodForm.trackStock,
        expirationDate: prodForm.expirationDate || null,
        notes: prodForm.notes || null,
      });
      setProdForm((prev) => ({
        ...prev,
        name: '',
        barcode: '',
        costPrice: '',
        salePrice: '',
        stock: '0',
        expirationDate: '',
        notes: '',
      }));
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Alertas de Almacén */}
      {(alerts.lowStockProducts.length > 0 || alerts.expiringSoonProducts.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-800 font-bold">
            <AlertTriangle className="w-5 h-5" />
            <span>Alertas de Almacén y Reposición</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {alerts.lowStockProducts.length > 0 && (
              <div>
                <p className="font-semibold text-amber-900 mb-1">Por agotar (Stock bajo):</p>
                <ul className="list-disc pl-5 text-amber-800 space-y-0.5">
                  {alerts.lowStockProducts.map((p) => (
                    <li key={p.id}>
                      {p.name} — queda {p.stock} {p.unit} (mín. {p.minStock})
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {alerts.expiringSoonProducts.length > 0 && (
              <div>
                <p className="font-semibold text-amber-900 mb-1">Próximos a vencer (15 días):</p>
                <ul className="list-disc pl-5 text-amber-800 space-y-0.5">
                  {alerts.expiringSoonProducts.map((p) => (
                    <li key={p.id}>
                      {p.name} — vence el {p.expirationDate}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sección Cuadernos */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-lg text-slate-800">Cuadernos de la Tienda</h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {notebooks.map((nb) => (
            <span
              key={nb.id}
              className="px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-sm font-semibold"
            >
              {nb.name}
            </span>
          ))}
        </div>

        {isAdmin && (
          <form onSubmit={handleCreateNotebook} className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              required
              value={nbName}
              onChange={(e) => setNbName(e.target.value)}
              placeholder="Nuevo cuaderno (ej. Piñatería)"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              value={nbDesc}
              onChange={(e) => setNbDesc(e.target.value)}
              placeholder="Descripción opcional"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Crear Cuaderno
            </button>
          </form>
        )}
      </div>

      {/* Sección Productos */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-lg text-slate-800">Catálogo de Productos y Servicios</h2>
        </div>

        {isAdmin && (
          <form onSubmit={handleCreateProduct} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <select
              required
              value={prodForm.notebookId}
              onChange={(e) => setProdForm({ ...prodForm, notebookId: e.target.value })}
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            >
              {notebooks.map((nb) => (
                <option key={nb.id} value={nb.id}>{nb.name}</option>
              ))}
            </select>

            <input
              type="text"
              required
              value={prodForm.name}
              onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
              placeholder="Nombre del producto"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            />

            <select
              value={prodForm.unit}
              onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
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
              value={prodForm.salePrice}
              onChange={(e) => setProdForm({ ...prodForm, salePrice: e.target.value })}
              placeholder="Precio Venta S/"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            />

            <input
              type="number"
              step="0.01"
              min="0"
              value={prodForm.costPrice}
              onChange={(e) => setProdForm({ ...prodForm, costPrice: e.target.value })}
              placeholder="Precio Compra S/ (opc.)"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            />

            <input
              type="number"
              step="0.001"
              min="0"
              value={prodForm.stock}
              onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
              placeholder="Stock inicial"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            />

            <input
              type="date"
              value={prodForm.expirationDate}
              onChange={(e) => setProdForm({ ...prodForm, expirationDate: e.target.value })}
              title="Fecha de caducidad (opcional)"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
            />

            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.trackStock}
                  onChange={(e) => setProdForm({ ...prodForm, trackStock: e.target.checked })}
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
    </div>
  );
}
