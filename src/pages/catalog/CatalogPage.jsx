import { useEffect, useState } from 'react';
import { notebooksApi, productsApi } from '../../services/api';
import StockAlerts from './StockAlerts';
import NotebookSection from './NotebookSection';
import ProductSection from './ProductSection';

export default function CatalogPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState({ lowStockProducts: [], expiringSoonProducts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [nbs, prodPage, alertData] = await Promise.all([
        notebooksApi.getAll(),
        productsApi.getAll(),
        productsApi.getAlerts(15),
      ]);
      setNotebooks(nbs);
      setProducts(prodPage.content || []);
      setAlerts(alertData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateNotebook(data) {
    setError('');
    try {
      await notebooksApi.create(data);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleUpdateNotebook(id, data) {
    setError('');
    try {
      await notebooksApi.update(id, data);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleDeleteNotebook(nb) {
    if (!window.confirm(`¿Eliminar el cuaderno "${nb.name}"?`)) return;
    setError('');
    try {
      await notebooksApi.remove(nb.id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveProduct(data, editingId) {
    setError('');
    try {
      if (editingId) {
        await productsApi.update(editingId, data);
      } else {
        await productsApi.create(data);
      }
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleToggleProduct(product) {
    if (!window.confirm(`¿Seguro que deseas desactivar "${product.name}"?`)) return;
    setError('');
    try {
      await productsApi.toggle(product.id);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRestockProduct(productId, data) {
    setError('');
    try {
      await productsApi.restock(productId, data);
      await loadAll();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">
        Cargando cuadernos y productos...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      <StockAlerts alerts={alerts} />

      <NotebookSection
        notebooks={notebooks}
        isAdmin={isAdmin}
        onCreateNotebook={handleCreateNotebook}
        onUpdateNotebook={handleUpdateNotebook}
        onDeleteNotebook={handleDeleteNotebook}
      />

      <ProductSection
        notebooks={notebooks}
        products={products}
        isAdmin={isAdmin}
        onSaveProduct={handleSaveProduct}
        onToggleProduct={handleToggleProduct}
        onRestockProduct={handleRestockProduct}
      />
    </div>
  );
}
