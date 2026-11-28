import { useState } from 'react';
import { X, Receipt } from 'lucide-react';

export default function RestockModal({ product, onClose, onRestock }) {
  const [quantity, setQuantity] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [receiptNote, setReceiptNote] = useState('');
  const [newCostPrice, setNewCostPrice] = useState(
    product?.costPrice != null ? String(product.costPrice) : ''
  );
  const [newSalePrice, setNewSalePrice] = useState(
    product?.salePrice != null ? String(product.salePrice) : ''
  );
  const [newExpirationDate, setNewExpirationDate] = useState(product?.expirationDate || '');
  const [saving, setSaving] = useState(false);

  if (!product) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onRestock(product.id, {
      quantity: Number(quantity),
      totalCost: totalCost !== '' ? Number(totalCost) : null,
      paymentMethod,
      receiptNote: receiptNote.trim() || null,
      newCostPrice: newCostPrice !== '' ? Number(newCostPrice) : null,
      newSalePrice: newSalePrice !== '' ? Number(newSalePrice) : null,
      newExpirationDate: newExpirationDate || null,
    });
    setSaving(false);
    if (ok) onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="font-bold text-lg text-slate-900">Ingresar Pedido / Boleta</h3>
              <p className="text-xs text-slate-500">
                {product.name} (Stock actual: {product.stock} {product.unit})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Cantidad comprada ({product.unit}) *
              </label>
              <input
                type="number"
                step="0.001"
                min="0.001"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Ej. 24"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Total pagado en Boleta S/
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={totalCost}
                onChange={(e) => setTotalCost(e.target.value)}
                placeholder="Ej. 85.00 (se registra gasto)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Pagado con</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                <option value="CASH">Efectivo</option>
                <option value="TRANSFER">Yape / Transferencia</option>
                <option value="CARD">Tarjeta</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">N° Boleta / Nota</label>
              <input
                type="text"
                value={receiptNote}
                onChange={(e) => setReceiptNote(e.target.value)}
                placeholder="Ej. Boleta B001-342"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <p className="text-xs font-semibold text-slate-600">
              Actualizar precios o vencimiento de este nuevo lote (opcional):
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Nuevo Costo S/</label>
                <input
                  type="number"
                  step="0.01"
                  value={newCostPrice}
                  onChange={(e) => setNewCostPrice(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Nuevo P. Venta S/</label>
                <input
                  type="number"
                  step="0.01"
                  value={newSalePrice}
                  onChange={(e) => setNewSalePrice(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Vencimiento</label>
                <input
                  type="date"
                  value={newExpirationDate}
                  onChange={(e) => setNewExpirationDate(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg cursor-pointer"
            >
              {saving ? 'Actualizando...' : 'Confirmar Ingreso de Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
