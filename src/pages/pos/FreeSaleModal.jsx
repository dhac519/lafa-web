import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function FreeSaleModal({ notebooks, onClose, onAdd }) {
  const [notebookId, setNotebookId] = useState(notebooks[0]?.id ? String(notebooks[0].id) : '');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const nb = notebooks.find((n) => String(n.id) === String(notebookId));
    if (!nb) return;

    onAdd({
      key: `free-${Date.now()}`,
      productId: null,
      notebookId: nb.id,
      notebookName: nb.name,
      name: description || 'Venta rápida',
      unit: 'UNIT',
      quantity: parseFloat(quantity) || 1,
      unitPrice: parseFloat(unitPrice) || 0,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
      >
        <h3 className="font-bold text-lg text-slate-900">Venta Rápida / Menudeo</h3>
        <p className="text-xs text-slate-500">
          Ideal para chicles, verduras al peso o copias sin necesidad de crear producto.
        </p>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Cuaderno</label>
          <select
            required
            value={notebookId}
            onChange={(e) => setNotebookId(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          >
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>{nb.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Detalle (opcional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej. 3 chicles o 1kg papa"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad</label>
            <input
              type="number"
              step="0.001"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Precio Unit. (S/)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              placeholder="0.50"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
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
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Agregar
          </button>
        </div>
      </form>
    </div>
  );
}
