import { useEffect, useState } from 'react';
import { Lock, Wallet, TrendingUp, TrendingDown, Smartphone } from 'lucide-react';
import { cashClosesApi, notebooksApi } from '../../services/api';
import CashCloseSection from './CashCloseSection';

export default function MovementsPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [selectedNotebook, setSelectedNotebook] = useState('');
  const [cashStatus, setCashStatus] = useState(null);
  const [closeHistory, setCloseHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAdmin) {
      notebooksApi.getAll().then(setNotebooks).catch(() => {});
    }
  }, [isAdmin]);

  useEffect(() => {
    loadData();
  }, [selectedNotebook]);

  async function loadData() {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [cStatus, cHist] = await Promise.all([
        cashClosesApi.getToday(selectedNotebook),
        cashClosesApi.getHistory(selectedNotebook),
      ]);
      setCashStatus(cStatus);
      setCloseHistory(cHist || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCloseRegister(data) {
    setError('');
    try {
      await cashClosesApi.close({
        ...data,
        notebookId: selectedNotebook ? Number(selectedNotebook) : null,
      });
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
        Solo el administrador puede ver y realizar el cierre de caja diario.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-slate-800">Selecciona la Caja a Cerrar</h2>
          <p className="text-xs text-slate-500">Cada cuaderno lleva su propio fondo inicial, efectivo y cierre diario.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedNotebook('')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
              selectedNotebook === '' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Caja General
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
        <div className="py-12 text-center text-slate-500 text-sm">Cargando caja...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Lock className="w-3.5 h-3.5 text-indigo-500" /> Total Dejado (Ayer)
              </div>
              <p className="text-2xl font-bold text-indigo-600 mt-1">
                S/ {Number(cashStatus?.openingBalance || 0).toFixed(2)}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Ventas Hoy
              </div>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                S/ {Number(cashStatus?.salesToday || 0).toFixed(2)}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <TrendingDown className="w-3.5 h-3.5 text-rose-500" /> Gastos Hoy
              </div>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                S/ {Number(cashStatus?.expensesToday || 0).toFixed(2)}
              </p>
            </div>

            <div className="bg-purple-50 border border-purple-200 p-4 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-800">
                <Smartphone className="w-3.5 h-3.5 text-purple-600" /> Yape Hoy
              </div>
              <p className="text-2xl font-bold text-purple-900 mt-1">
                S/ {Number(cashStatus?.transferToday || 0).toFixed(2)}
              </p>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-2xl col-span-2 lg:col-span-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Wallet className="w-4 h-4" /> Efectivo en Cajón
              </div>
              <p className="text-2xl font-bold mt-1">
                S/ {Number(cashStatus?.expectedCashInDrawer || 0).toFixed(2)}
              </p>
            </div>
          </div>

          <CashCloseSection
            cashStatus={cashStatus}
            history={closeHistory}
            onCloseRegister={handleCloseRegister}
          />
        </>
      )}
    </div>
  );
}
