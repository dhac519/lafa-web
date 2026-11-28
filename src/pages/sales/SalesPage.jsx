import { useEffect, useState } from 'react';
import { ReceiptText, XCircle } from 'lucide-react';
import { notebooksApi, salesApi } from '../../services/api';

export default function SalesPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [sales, setSales] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState('');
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
      setSales(page.content || []);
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
          <div className="space-y-3">
            {sales.map((sale) => (
              <div
                key={sale.id}
                className={`p-4 rounded-xl border ${
                  sale.status === 'CANCELLED'
                    ? 'bg-slate-50 border-slate-200 opacity-70'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <div>
                    <span className="font-bold text-slate-900">Ticket #{sale.id}</span>
                    <span className="text-xs text-slate-500 ml-2">
                      {new Date(sale.saleDate).toLocaleString()} • por {sale.sellerName} • {sale.paymentMethod}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {sale.status === 'CANCELLED' ? (
                      <span className="text-xs font-bold px-2 py-0.5 bg-rose-100 text-rose-700 rounded">
                        ANULADA
                      </span>
                    ) : (
                      isAdmin && (
                        <button
                          onClick={() => handleCancel(sale.id)}
                          className="text-xs text-rose-600 hover:bg-rose-50 px-2 py-1 rounded flex items-center gap-1 font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Anular
                        </button>
                      )
                    )}
                    <span className="text-lg font-bold text-emerald-600">
                      S/ {Number(sale.total).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  {sale.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        <span className="font-semibold text-indigo-600">[{item.notebookName}]</span>{' '}
                        {item.quantity} x {item.description} (S/ {Number(item.unitPrice).toFixed(2)})
                      </span>
                      <span className="font-semibold text-slate-800">
                        S/ {Number(item.subtotal).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {sales.length === 0 && (
              <p className="py-10 text-center text-slate-400 text-sm">
                No hay ventas registradas para este filtro.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
