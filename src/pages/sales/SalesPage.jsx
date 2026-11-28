import { useEffect, useState } from 'react';
import { ReceiptText, Pencil, Trash2, XCircle } from 'lucide-react';
import { notebooksApi, salesApi } from '../../services/api';
import SaleEditModal from './SaleEditModal';

const PAYMENT_LABELS = {
  CASH: 'Efectivo',
  TRANSFER: 'Yape / Transf.',
  CARD: 'Tarjeta',
  CREDIT: 'Fiado',
};

export default function SalesPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [sales, setSales] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState('');
  const [editingSale, setEditingSale] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    notebooksApi.getAll().then(setNotebooks).catch(() => {});
  }, []);

  useEffect(() => {
    loadSales();
  }, [selectedNotebook]);

  async function loadSales() {
    setLoading(true);
    setError('');
    try {
      const page = await salesApi.getAll(selectedNotebook);
      const sorted = [...(page.content || [])].sort(
        (a, b) => new Date(b.saleDate) - new Date(a.saleDate)
      );
      setSales(sorted);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(saleId) {
    if (!window.confirm(`¿Anular la venta #${saleId}? Se devolverá el stock de los productos.`)) return;
    try {
      await salesApi.cancel(saleId);
      loadSales();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(saleId) {
    if (!window.confirm(`¿Eliminar definitivamente la venta #${saleId}? Se restaurará el stock de los productos.`)) return;
    try {
      await salesApi.remove(saleId);
      loadSales();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-indigo-600" />
            <h2 className="font-bold text-lg text-slate-800">Historial de Ventas</h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedNotebook('')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                selectedNotebook === '' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Todos los cuadernos
            </button>
            {notebooks.map((nb) => (
              <button
                key={nb.id}
                onClick={() => setSelectedNotebook(String(nb.id))}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  selectedNotebook === String(nb.id) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {nb.name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-slate-400 text-sm">Cargando ventas...</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Ticket</th>
                  <th className="py-3 px-4">Pago / Cliente</th>
                  <th className="py-3 px-4">Detalle</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  {isAdmin && <th className="py-3 px-4 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sales.map((sale) => (
                  <tr
                    key={sale.id}
                    className={sale.status === 'CANCELLED' ? 'bg-slate-50 opacity-65' : 'hover:bg-slate-50/70'}
                  >
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-600">
                      {new Date(sale.saleDate).toLocaleString('es-PE', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-900">#{sale.id}</span>
                      <span className="block text-[11px] text-slate-400">{sale.sellerName}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                          sale.paymentMethod === 'CREDIT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {PAYMENT_LABELS[sale.paymentMethod] || sale.paymentMethod}
                      </span>
                      {sale.customerName && (
                        <span className="block text-xs font-medium text-amber-700 mt-0.5">
                          {sale.customerName}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 space-y-0.5 min-w-[220px]">
                      {sale.items.map((item) => (
                        <div key={item.id}>
                          <span className="font-semibold text-indigo-600">[{item.notebookName}]</span>{' '}
                          {item.quantity} x {item.description}{' '}
                          <span className="text-slate-400">(S/ {Number(item.unitPrice).toFixed(2)})</span>
                        </div>
                      ))}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600 whitespace-nowrap">
                      S/ {Number(sale.total).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {sale.status === 'CANCELLED' ? (
                        <span className="text-xs font-bold px-2 py-0.5 bg-rose-100 text-rose-700 rounded">
                          ANULADA
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded">
                          OK
                        </span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {sale.status !== 'CANCELLED' && (
                            <>
                              <button
                                onClick={() => setEditingSale(sale)}
                                title="Editar venta"
                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleCancel(sale.id)}
                                title="Anular venta"
                                className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDelete(sale.id)}
                            title="Eliminar venta y restaurar stock"
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {sales.length === 0 && (
              <p className="py-10 text-center text-slate-400 text-sm">
                No hay ventas registradas para este filtro.
              </p>
            )}
          </div>
        )}
      </div>

      {editingSale && (
        <SaleEditModal
          sale={editingSale}
          onClose={() => setEditingSale(null)}
          onSaved={loadSales}
        />
      )}
    </div>
  );
}
