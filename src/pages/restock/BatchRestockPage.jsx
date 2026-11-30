import { useEffect, useState } from 'react';
import { Search, Receipt, Plus, Trash2, CheckCircle2, PackagePlus } from 'lucide-react';
import { notebooksApi, productsApi } from '../../services/api';
import { MARKUP_CATEGORIES, calcMarginPct, calcSuggestedRange } from '../../utils/markupSuggestions';
import ProductFormModal from '../catalog/ProductFormModal';

export default function BatchRestockPage() {
  const [notebooks, setNotebooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState('');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [receiptNote, setReceiptNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showCreateProduct, setShowCreateProduct] = useState(false);

  async function handleCreateProduct(payload) {
    try {
      const created = await productsApi.create(payload);
      const page = await productsApi.getAll(selectedNotebook, search);
      setProducts(page.content || []);
      addProduct(created);
      return true;
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
      return false;
    }
  }

  useEffect(() => {
    notebooksApi.getAll().then(setNotebooks).catch(() => {});
  }, []);

  useEffect(() => {
    productsApi.getAll(selectedNotebook, search)
      .then((page) => setProducts(page.content || []))
      .catch(() => {});
  }, [selectedNotebook, search]);

  function addProduct(p) {
    setMessage(null);
    setItems((prev) => {
      if (prev.some((i) => i.productId === p.id)) return prev;
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          notebookName: p.notebookName,
          unit: p.unit,
          currentStock: p.stock,
          byPack: false,
          packs: '1',
          unitsPerPack: '6',
          quantity: '1',
          subtotalCost: '',
          newCostPrice: p.costPrice != null ? String(p.costPrice) : '',
          newSalePrice: String(p.salePrice),
          newExpirationDate: p.expirationDate || '',
          markupCategoryId: '',
        },
      ];
    });
  }

  function updateItem(productId, field, value) {
    setItems((prev) =>
      prev.map((i) => {
        if (i.productId !== productId) return i;
        const next = { ...i, [field]: value };
        if (next.byPack && (field === 'packs' || field === 'unitsPerPack' || field === 'byPack')) {
          const totalUnits = (Number(next.packs) || 0) * (Number(next.unitsPerPack) || 0);
          if (totalUnits > 0) next.quantity = String(totalUnits);
        }
        if (field === 'subtotalCost' || field === 'quantity' || field === 'packs' || field === 'unitsPerPack') {
          const qty = Number(next.quantity);
          const sub = Number(next.subtotalCost);
          if (qty > 0 && sub > 0) {
            next.newCostPrice = (sub / qty).toFixed(2);
          }
        }
        return next;
      })
    );
  }

  function removeItem(productId) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  const totalBoleta = items.reduce((sum, i) => sum + (Number(i.subtotalCost) || 0), 0);

  async function handleSaveBatch(e) {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setMessage(null);
    try {
      await productsApi.batchRestock({
        receiptNote: receiptNote.trim() || null,
        paymentMethod,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: Number(i.quantity),
          subtotalCost: i.subtotalCost !== '' ? Number(i.subtotalCost) : null,
          newCostPrice: i.newCostPrice !== '' ? Number(i.newCostPrice) : null,
          newSalePrice: i.newSalePrice !== '' ? Number(i.newSalePrice) : null,
          newExpirationDate: i.newExpirationDate || null,
        })),
      });
      setItems([]);
      setReceiptNote('');
      const page = await productsApi.getAll(selectedNotebook, search);
      setProducts(page.content || []);
      setMessage({
        type: 'success',
        text: `¡Boleta guardada! Se actualizó el stock de ${items.length} producto(s).`,
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Izquierda: Buscador de productos para agregar a la boleta */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-slate-800">1. Selecciona productos</h2>
            <button
              type="button"
              onClick={() => setShowCreateProduct(true)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Nuevo Producto
            </button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedNotebook('')}
              className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                selectedNotebook === '' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              Todos
            </button>
            {notebooks.map((nb) => (
              <button
                key={nb.id}
                onClick={() => setSelectedNotebook(String(nb.id))}
                className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  selectedNotebook === String(nb.id) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {nb.name}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 max-h-[450px] overflow-y-auto">
            {products.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500">
                    {p.notebookName} • Stock actual: {p.stock} {p.unit}
                  </p>
                </div>
                <button
                  onClick={() => addProduct(p)}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Derecha: Lista de la boleta para editar cantidades y guardar todo junto */}
      <form onSubmit={handleSaveBatch} className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
          <Receipt className="w-5 h-5 text-emerald-600" />
          <h2 className="font-bold text-lg text-slate-800">2. Detalle de Boleta / Pedido ({items.length})</h2>
        </div>

        {message && (
          <div
            className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">N° Boleta / Proveedor</label>
            <input
              type="text"
              value={receiptNote}
              onChange={(e) => setReceiptNote(e.target.value)}
              placeholder="Ej. Boleta B001-455 Mayorista"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Pagado con</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            >
              <option value="CASH">Efectivo</option>
              <option value="TRANSFER">Yape / Transferencia</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 max-h-[380px] overflow-y-auto">
          {items.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-10 border border-dashed border-slate-200 rounded-xl">
              Agrega los productos que compraste desde la lista de la izquierda.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <span className="font-bold text-sm text-slate-800">{item.name}</span>
                    <span className="text-xs text-slate-500 ml-2">
                      ({item.notebookName} • Stock actual: {item.currentStock})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateItem(item.productId, 'byPack', !item.byPack)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer border ${
                        item.byPack
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-300'
                      }`}
                    >
                      <PackagePlus className="w-3 h-3" /> Por paquete
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {item.byPack && (
                  <div className="grid grid-cols-2 gap-2 p-2 bg-indigo-50/70 border border-indigo-200 rounded-lg text-xs">
                    <div>
                      <label className="text-indigo-700 font-medium block mb-0.5">Cant. Paquetes</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.packs}
                        onChange={(e) => updateItem(item.productId, 'packs', e.target.value)}
                        className="w-full px-2 py-1 bg-white border border-indigo-200 rounded"
                      />
                    </div>
                    <div>
                      <label className="text-indigo-700 font-medium block mb-0.5">Unidades x Paquete</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.unitsPerPack}
                        onChange={(e) => updateItem(item.productId, 'unitsPerPack', e.target.value)}
                        className="w-full px-2 py-1 bg-white border border-indigo-200 rounded"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  <div>
                    <label className="text-slate-500 block mb-0.5">Cant. ({item.unit}) *</label>
                    <input
                      type="number"
                      step="0.001"
                      min="0.001"
                      required
                      value={item.quantity}
                      onChange={(e) => updateItem(item.productId, 'quantity', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block mb-0.5">Subtotal Pagado S/</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.subtotalCost}
                      onChange={(e) => updateItem(item.productId, 'subtotalCost', e.target.value)}
                      placeholder="0.00"
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block mb-0.5">Costo Unit. S/</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.newCostPrice}
                      onChange={(e) => updateItem(item.productId, 'newCostPrice', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block mb-0.5">P. Venta S/</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.newSalePrice}
                      onChange={(e) => updateItem(item.productId, 'newSalePrice', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-slate-500 block mb-0.5">Vencimiento</label>
                    <input
                      type="date"
                      value={item.newExpirationDate}
                      onChange={(e) => updateItem(item.productId, 'newExpirationDate', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded"
                    />
                  </div>
                </div>

                {(() => {
                  const cat = MARKUP_CATEGORIES.find((c) => c.id === item.markupCategoryId);
                  const range = calcSuggestedRange(item.newCostPrice, cat);
                  const margin = calcMarginPct(item.newCostPrice, item.newSalePrice);
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
                      <div className="flex items-center gap-2">
                        <select
                          value={item.markupCategoryId}
                          onChange={(e) => updateItem(item.productId, 'markupCategoryId', e.target.value)}
                          className="px-2 py-1 bg-white border border-slate-200 rounded text-[11px]"
                        >
                          <option value="">Categoría (recargo sugerido)...</option>
                          {MARKUP_CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label} (+{c.minPct}–{c.maxPct}%)
                            </option>
                          ))}
                        </select>
                        {range && (
                          <button
                            type="button"
                            onClick={() => updateItem(item.productId, 'newSalePrice', range.recommendedPrice)}
                            className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-semibold cursor-pointer"
                          >
                            Sugerido: S/ {range.minPrice}–{range.maxPrice} (Usar S/ {range.recommendedPrice})
                          </button>
                        )}
                      </div>
                      {margin !== null && (
                        <span className={`font-semibold ${Number(margin) < 5 ? 'text-rose-600' : 'text-emerald-700'}`}>
                          Margen actual: +{margin}%
                        </span>
                      )}
                    </div>
                  );
                })()}
              </div>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-500 block">Total Boleta (se registrará como gasto):</span>
            <span className="text-xl font-bold text-slate-900">S/ {totalBoleta.toFixed(2)}</span>
          </div>
          <button
            type="submit"
            disabled={items.length === 0 || loading}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl cursor-pointer"
          >
            {loading ? 'Guardando Boleta...' : 'Guardar Boleta y Sumar Stock'}
          </button>
        </div>
      </form>

      {showCreateProduct && (
        <ProductFormModal
          notebooks={notebooks}
          product={null}
          onClose={() => setShowCreateProduct(false)}
          onSave={handleCreateProduct}
        />
      )}
    </div>
  );
}
