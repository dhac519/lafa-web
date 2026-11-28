import { useEffect, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { customersApi, salesApi } from '../../services/api';

export default function SaleEditModal({ sale, onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState(sale.paymentMethod || 'CASH');
  const [customerId, setCustomerId] = useState(sale.customerId ? String(sale.customerId) : '');
  const [saleDate, setSaleDate] = useState(() => {
    if (!sale.saleDate) return '';
    return String(sale.saleDate).slice(0, 16);
  });
  const [items, setItems] = useState(() =>
    (sale.items || []).map((item) => ({
      productId: item.productId,
      notebookId: item.notebookId,
      notebookName: item.notebookName,
      description: item.description,
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
    }))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    customersApi.getAll().then(setCustomers).catch(() => {});
  }, []);

  function updateItem(idx, field, value) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  function removeItem(idx) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  const total = items.reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0),
    0
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (paymentMethod === 'CREDIT' && !customerId) {
      setError('Selecciona un cliente para ventas al fiado.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await salesApi.update(sale.id, {
        customerId: paymentMethod === 'CREDIT' ? Number(customerId) : null,
        paymentMethod,
        saleDate: saleDate ? `${saleDate}:00` : null,
        items: items.map((it) => ({
          productId: it.productId,
          notebookId: it.notebookId,
          description: it.description,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unitPrice),
        })),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <h3 className="font-bold text-lg text-slate-900">Editar Ticket #{sale.id}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Método de Pago</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                <option value="CASH">Efectivo</option>
                <option value="TRANSFER">Yape / Transferencia</option>
                <option value="CARD">Tarjeta</option>
                <option value="CREDIT">Fiado (Crédito)</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Fecha y Hora</label>
              <input
                type="datetime-local"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            {paymentMethod === 'CREDIT' && (
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Cliente (Fiado) *</label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="">-- Selecciona cliente --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="block font-medium text-slate-700">Productos del Ticket</label>
            {items.map((it, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                <div className="sm:col-span-5">
                  <span className="text-[11px] font-semibold text-indigo-600">[{it.notebookName}]</span>
                  <input
                    type="text"
                    value={it.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    className="w-full mt-0.5 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[11px] text-slate-500 block">Cantidad</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={it.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[11px] text-slate-500 block">Precio Unit. S/</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={it.unitPrice}
                    onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={items.length <= 1}
                    onClick={() => removeItem(idx)}
                    title="Quitar ítem"
                    className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200">
            <div className="text-base font-bold text-slate-900">
              Nuevo Total: <span className="text-emerald-600">S/ {total.toFixed(2)}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer"
              >
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
