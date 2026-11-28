import { useEffect, useState } from 'react';
import { notebooksApi, productsApi, salesApi } from '../../services/api';
import ProductGrid from './ProductGrid';
import CartTicket from './CartTicket';
import FreeSaleModal from './FreeSaleModal';

export default function PosPage() {
  const [notebooks, setNotebooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showFreeModal, setShowFreeModal] = useState(false);

  useEffect(() => {
    notebooksApi.getAll().then(setNotebooks).catch((err) => setMessage({ type: 'error', text: err.message }));
  }, []);

  useEffect(() => {
    loadProducts();
  }, [selectedNotebook, search]);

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

  async function handleCheckout() {
    if (cart.length === 0) return;
    setLoading(true);
    setMessage(null);
    try {
      const sale = await salesApi.create({
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.productId,
          notebookId: item.notebookId,
          description: item.name,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      });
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
      <ProductGrid
        notebooks={notebooks}
        products={products}
        selectedNotebook={selectedNotebook}
        search={search}
        onSelectNotebook={setSelectedNotebook}
        onSearchChange={setSearch}
        onOpenFreeSale={() => setShowFreeModal(true)}
        onAddProduct={addProductToCart}
      />

      <CartTicket
        cart={cart}
        paymentMethod={paymentMethod}
        loading={loading}
        message={message}
        onUpdateItem={updateItem}
        onRemoveItem={removeItem}
        onPaymentMethodChange={setPaymentMethod}
        onCheckout={handleCheckout}
      />

      {showFreeModal && (
        <FreeSaleModal
          notebooks={notebooks}
          onClose={() => setShowFreeModal(false)}
          onAdd={(item) => setCart((prev) => [...prev, item])}
        />
      )}
    </div>
  );
}
