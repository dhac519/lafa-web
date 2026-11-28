import { useState } from 'react';
import { ShoppingCart, Trash2, CheckCircle2, UserPlus } from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'CASH', label: 'Efectivo' },
  { id: 'TRANSFER', label: 'Yape / Transf.' },
  { id: 'CARD', label: 'Tarjeta' },
  { id: 'CREDIT', label: 'Fiado' },
];

export default function CartTicket({
  cart,
  paymentMethod,
  customers = [],
  customerId = '',
  loading,
  message,
  onUpdateItem,
  onRemoveItem,
  onPaymentMethodChange,
  onCustomerChange,
  onQuickCreateCustomer,
  onCheckout,
}) {
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const total = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );

  async function handleAddCustomer(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    await onQuickCreateCustomer(newName.trim(), newPhone.trim());
    setNewName('');
    setNewPhone('');
    setShowNewCustomer(false);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col h-fit sticky top-4 shadow-sm">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
        <ShoppingCart className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg text-slate-800">Ticket Actual</h2>
      </div>

      {message && (
        <div
          className={`mt-3 p-3 rounded-lg text-sm flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="my-4 space-y-3 max-h-96 overflow-y-auto">
        {cart.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">
            Toca un producto o usa Venta Libre para agregar al ticket.
          </p>
        ) : (
          cart.map((item) => (
            <div key={item.key} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <p className="font-semibold text-sm text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.notebookName}</p>
                </div>
                <button
                  onClick={() => onRemoveItem(item.key)}
                  className="text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-slate-500 block mb-0.5">Cant. ({item.unit})</label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    value={item.quantity}
                    onChange={(e) => onUpdateItem(item.key, 'quantity', e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-medium"
                  />
                </div>
                <div>
                  <label className="text-slate-500 block mb-0.5">Precio S/ (Editable)</label>
                  <input
                    type="number"
                    step="0.10"
                    min="0.01"
                    value={item.unitPrice}
                    onChange={(e) => onUpdateItem(item.key, 'unitPrice', e.target.value)}
                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded font-medium"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Método de Pago</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {PAYMENT_METHODS.map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => onPaymentMethodChange(pm.id)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  paymentMethod === pm.id
                    ? pm.id === 'CREDIT'
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {pm.label}
              </button>
            ))}
          </div>
        </div>

        {paymentMethod === 'CREDIT' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-amber-900">Cliente que fía *</label>
              <button
                type="button"
                onClick={() => setShowNewCustomer((s) => !s)}
                className="text-amber-700 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" /> Nuevo
              </button>
            </div>

            {showNewCustomer ? (
              <form onSubmit={handleAddCustomer} className="space-y-1.5">
                <input
                  type="text"
                  required
                  placeholder="Nombre del cliente *"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Teléfono (opc.)"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-white border border-amber-300 rounded"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-amber-600 text-white font-semibold rounded cursor-pointer"
                  >
                    Crear
                  </button>
                </div>
              </form>
            ) : (
              <select
                value={customerId}
                onChange={(e) => onCustomerChange(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded font-medium"
              >
                <option value="">-- Selecciona cliente --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {Number(c.pendingBalance) > 0 ? `(Debe S/ ${Number(c.pendingBalance).toFixed(2)})` : ''}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <div className="flex justify-between items-center text-xl font-bold text-slate-900">
          <span>Total</span>
          <span>S/ {total.toFixed(2)}</span>
        </div>

        <button
          disabled={cart.length === 0 || loading}
          onClick={onCheckout}
          className={`w-full py-3 disabled:bg-slate-300 text-white font-bold rounded-xl transition cursor-pointer ${
            paymentMethod === 'CREDIT' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {loading
            ? 'Procesando...'
            : paymentMethod === 'CREDIT'
              ? `Anotar Fiado S/ ${total.toFixed(2)}`
              : `Cobrar S/ ${total.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
}
