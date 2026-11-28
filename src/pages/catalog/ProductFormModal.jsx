import { useEffect, useState } from 'react';
import { X, PackagePlus } from 'lucide-react';
import { MARKUP_CATEGORIES, calcMarginPct, calcSuggestedRange } from '../../utils/markupSuggestions';

export default function ProductFormModal({ notebooks, product, onClose, onSave }) {
  const isEditing = Boolean(product);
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
  const [saving, setSaving] = useState(false);
  const [packCalc, setPackCalc] = useState({ enabled: false, packs: '1', unitsPerPack: '6', totalCost: '' });
  const [markupCategoryId, setMarkupCategoryId] = useState('');

  function applyPackCalc(nextCalc) {
    setPackCalc(nextCalc);
    const packs = Number(nextCalc.packs) || 0;
    const units = Number(nextCalc.unitsPerPack) || 0;
    const total = Number(nextCalc.totalCost) || 0;
    const qty = packs * units;
    setForm((prev) => ({
      ...prev,
      ...(qty > 0 && !isEditing ? { stock: String(qty) } : {}),
      ...(qty > 0 && total > 0 ? { costPrice: (total / qty).toFixed(2) } : {}),
    }));
  }

  const selectedCat = MARKUP_CATEGORIES.find((c) => c.id === markupCategoryId);
  const suggestedRange = calcSuggestedRange(form.costPrice, selectedCat);
  const currentMargin = calcMarginPct(form.costPrice, form.salePrice);

  useEffect(() => {
    if (product) {
      setForm({
        notebookId: String(product.notebookId),
        name: product.name || '',
        barcode: product.barcode || '',
        unit: product.unit || 'UNIT',
        costPrice: product.costPrice != null ? String(product.costPrice) : '',
        salePrice: product.salePrice != null ? String(product.salePrice) : '',
        stock: product.stock != null ? String(product.stock) : '0',
        minStock: product.minStock != null ? String(product.minStock) : '5',
        trackStock: Boolean(product.trackStock),
        expirationDate: product.expirationDate || '',
        notes: product.notes || '',
      });
    } else if (notebooks.length > 0) {
      setForm((prev) => ({ ...prev, notebookId: String(notebooks[0].id) }));
    }
  }, [product, notebooks]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      notebookId: Number(form.notebookId),
      name: form.name.trim(),
      barcode: form.barcode.trim() || null,
      unit: form.unit,
      costPrice: form.costPrice !== '' ? Number(form.costPrice) : null,
      salePrice: Number(form.salePrice),
      stock: form.stock !== '' ? Number(form.stock) : 0,
      minStock: form.minStock !== '' ? Number(form.minStock) : 5,
      trackStock: form.trackStock,
      expirationDate: form.expirationDate || null,
      notes: form.notes.trim() || null,
    };
    const ok = await onSave(payload, product?.id);
    setSaving(false);
    if (ok) onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <h3 className="font-bold text-lg text-slate-900">
            {isEditing ? `Editar Producto: ${product.name}` : 'Crear Nuevo Producto / Servicio'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Cuaderno *</label>
            <select
              required
              value={form.notebookId}
              onChange={(e) => setForm({ ...form, notebookId: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            >
              {notebooks.map((nb) => (
                <option key={nb.id} value={nb.id}>{nb.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Nombre del producto *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej. Arroz Extra o Copia B/N"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Código de barras (opcional)</label>
            <input
              type="text"
              value={form.barcode}
              onChange={(e) => setForm({ ...form, barcode: e.target.value })}
              placeholder="Ej. 7751234567890"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Unidad de medida *</label>
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            >
              <option value="UNIT">Unidad (UNIT)</option>
              <option value="KG">Kilos (KG)</option>
              <option value="PACK">Paquete / Caja (PACK)</option>
              <option value="SERVICE">Servicio / Copia (SERVICE)</option>
            </select>
          </div>

          <div className="sm:col-span-2 bg-indigo-50/60 border border-indigo-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-800 flex items-center gap-1.5">
                <PackagePlus className="w-4 h-4" /> ¿Compraste por paquete / caja? (Calcula costo unitario)
              </span>
              <button
                type="button"
                onClick={() => setPackCalc((p) => ({ ...p, enabled: !p.enabled }))}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                {packCalc.enabled ? 'Ocultar' : 'Usar calculadora'}
              </button>
            </div>
            {packCalc.enabled && (
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-indigo-700 block mb-0.5">Paquetes</label>
                  <input
                    type="number"
                    min="1"
                    value={packCalc.packs}
                    onChange={(e) => applyPackCalc({ ...packCalc, packs: e.target.value })}
                    className="w-full px-2 py-1.5 bg-white border border-indigo-200 rounded"
                  />
                </div>
                <div>
                  <label className="text-indigo-700 block mb-0.5">Unid. x Paquete</label>
                  <input
                    type="number"
                    min="1"
                    value={packCalc.unitsPerPack}
                    onChange={(e) => applyPackCalc({ ...packCalc, unitsPerPack: e.target.value })}
                    className="w-full px-2 py-1.5 bg-white border border-indigo-200 rounded"
                  />
                </div>
                <div>
                  <label className="text-indigo-700 block mb-0.5">Pagado total S/</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Ej. 30.00"
                    value={packCalc.totalCost}
                    onChange={(e) => applyPackCalc({ ...packCalc, totalCost: e.target.value })}
                    className="w-full px-2 py-1.5 bg-white border border-indigo-200 rounded"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Precio Compra S/ (opcional)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
              placeholder="Ej. 3.50"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-medium text-slate-700">Precio Venta S/ *</label>
              {currentMargin !== null && (
                <span className="text-xs font-semibold text-emerald-700">+{currentMargin}% ganancia</span>
              )}
            </div>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
              placeholder="Ej. 4.20"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5">
            <span className="font-medium text-slate-600">Recargo sugerido:</span>
            <select
              value={markupCategoryId}
              onChange={(e) => setMarkupCategoryId(e.target.value)}
              className="px-2 py-1 bg-white border border-slate-300 rounded text-xs"
            >
              <option value="">Elegir categoría...</option>
              {MARKUP_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} (+{c.minPct}–{c.maxPct}%)
                </option>
              ))}
            </select>
            {suggestedRange && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, salePrice: suggestedRange.recommendedPrice }))}
                className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded font-semibold cursor-pointer"
              >
                Rango S/ {suggestedRange.minPrice}–{suggestedRange.maxPrice} (Usar S/ {suggestedRange.recommendedPrice})
              </button>
            )}
          </div>

          <div className="sm:col-span-2 flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <input
              id="trackStockCheck"
              type="checkbox"
              checked={form.trackStock}
              onChange={(e) => setForm({ ...form, trackStock: e.target.checked })}
            />
            <label htmlFor="trackStockCheck" className="font-medium text-slate-700 cursor-pointer">
              Controlar Stock en Almacén (desmarca para copias, impresiones o chicles sueltos)
            </label>
          </div>

          {form.trackStock && (
            <>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Stock Actual</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Stock Mínimo (alerta)</label>
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  value={form.minStock}
                  onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </>
          )}

          <div>
            <label className="block font-medium text-slate-700 mb-1">Fecha de Caducidad (opcional)</label>
            <input
              type="date"
              value={form.expirationDate}
              onChange={(e) => setForm({ ...form, expirationDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Notas / Proveedor (opcional)</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Ej. Comprar en mayorista los martes"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-200">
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
              {saving ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
