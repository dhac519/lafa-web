import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Plus, Trash2, CheckCircle2, Zap } from 'lucide-react';
import { notebooksApi, productsApi, salesApi } from '../services/api';

export default function PosPage() {
  const [notebooks, setNotebooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Modal de venta libre (chicles, menudeo, servicios sin catálogo)
  const [showFreeModal, setShowFreeModal] = useState(false);
  const [freeNotebookId, setFreeNotebookId] = useState('');
  const [freeDesc, setFreeDesc] = useState('');
  const [freeQty, setFreeQty] = useState('1');
  const [freePrice, setFreePrice] = useState('');

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [selectedNotebook, search]);

  async function loadInitial() {
    try {
      const nbs = await notebooksApi.getAll();
      setNotebooks(nbs);
      if (nbs.length > 0) setFreeNotebookId(String(nbs[0].id));
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function loadProducts() {
    try {
      const page = await productsApi.getAll(selectedNotebook, search);
      setProducts(page.content || []);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  function addProductToCart(product) {
    setMessage(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Number((item.quantity + 1).toFixed(3)) }
            : item
        );
      }
      return [
        ...prev,
        {
          key: `p-${product.id}`,
          productId: product.id,
          notebookId: product.notebookId,
          notebookName: product.notebookName,
          name: product.name,
          unit: product.unit,
          quantity: 1,
          unitPrice: product.salePrice,
        },
      ];
    });
  }

  function addFreeItem(e) {
    e.preventDefault();
    const nb = notebooks.find((n) => String(n.id) === String(freeNotebookId));
    if (!nb) return;

    setCart((prev) => [
      ...prev,
      {
        key: `free-${Date.now()}`,
        productId: null,
        notebookId: nb.id,
        notebookName: nb.name,
        name: freeDesc || 'Venta rápida',
        unit: 'UNIT',
        quantity: parseFloat(freeQty) || 1,
        unitPrice: parseFloat(freePrice) || 0,
      },
    ]);
    setFreeDesc('');
    setFreeQty('1');
    setFreePrice('');
    setShowFreeModal(false);
  }

  function updateItem(key, field, value) {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [field]: value === '' ? '' : Number(value) } : item
      )
    );
  }

  function removeItem(key) {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }

  const total = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );

  async function handleCheckout() {
    if (cart.length === 0) return;
    setLoading(true);
    setMessage(null);
    try {
      const payload = {
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.productId,
          notebookId: item.notebookId,
          description: item.name,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      };
      const sale = await salesApi.create(payload);
      setCart([]);
      loadProducts();
      setMessage({
        type: 'success',
        text: `¡Venta #${sale.id} registrada por S/ ${Number(sale.total).toFixed(2)}!`,
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Columna Izquierda: Catálogo */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto (ej. arroz, copia, cuaderno)..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFreeModal(true)}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
          >
            <Zap className="w-4 h-4" /> Venta Libre (Menudeo)
          </button>
        </div>

        {/* Filtro por Cuaderno */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedNotebook('')}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
              selectedNotebook === ''
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Todos
          </button>
          {notebooks.map((nb) => (
            <button
              key={nb.id}
              onClick={() => setSelectedNotebook(String(nb.id))}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                selectedNotebook === String(nb.id)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {nb.name}
            </button>
          ))}
        </div>

        {/* Grid de Productos */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => addProductToCart(p)}
              className="text-left p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-400 hover:shadow-sm transition flex flex-col justify-between cursor-pointer"
            >
              <div>
                <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {p.notebookName}
                </span>
                <h3 className="font-semibold text-slate-800 mt-2 line-clamp-2">{p.name}</h3>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="text-lg font-bold text-slate-900">
                  S/ {Number(p.salePrice).toFixed(2)}
                </span>
                <span className="text-xs text-slate-500">
                  {p.trackStock ? `Stock: ${p.stock} ${p.unit}` : p.unit}
                </span>
              </div>
            </button>
          ))}
          {products.length === 0 && (
            <div className="col-span-full py-10 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
              No hay productos en este cuaderno todavía. Puedes usar "Venta Libre".
            </div>
          )}
        </div>
      </div>

      {/* Columna Derecha: Ticket / Carrito */}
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
                    onClick={() => removeItem(item.key)}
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
                      onChange={(e) => updateItem(item.key, 'quantity', e.target.value)}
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
                      onChange={(e) => updateItem(item.key, 'unitPrice', e.target.value)}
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
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'CASH', label: 'Efectivo' },
                { id: 'TRANSFER', label: 'Yape / Transf.' },
                { id: 'CARD', label: 'Tarjeta' },
              ].map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center text-xl font-bold text-slate-900">
            <span>Total</span>
            <span>S/ {total.toFixed(2)}</span>
          </div>

          <button
            disabled={cart.length === 0 || loading}
            onClick={handleCheckout}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl transition cursor-pointer"
          >
            {loading ? 'Procesando...' : `Cobrar S/ ${total.toFixed(2)}`}
          </button>
        </div>
      </div>

      {/* Modal Venta Libre */}
      {showFreeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={addFreeItem}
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
                value={freeNotebookId}
                onChange={(e) => setFreeNotebookId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                {notebooks.map((nb) => (
                  <option key={nb.id} value={nb.id}>
                    {nb.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Detalle (opcional)</label>
              <input
                type="text"
                value={freeDesc}
                onChange={(e) => setFreeDesc(e.target.value)}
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
                  value={freeQty}
                  onChange={(e) => setFreeQty(e.target.value)}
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
                  value={freePrice}
                  onChange={(e) => setFreePrice(e.target.value)}
                  placeholder="0.50"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFreeModal(false)}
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
      )}
    </div>
  );
}
