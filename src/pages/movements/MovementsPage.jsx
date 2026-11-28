import { useEffect, useState } from 'react';
import { Lock, Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { cashClosesApi, reportsApi } from '../../services/api';
import CashCloseSection from './CashCloseSection';

export default function MovementsPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [summary, setSummary] = useState(null);
  const [cashStatus, setCashStatus] = useState(null);
  const [closeHistory, setCloseHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    try {
      const [rep, cStatus, cHist] = await Promise.all([
        reportsApi.getSummary(),
        cashClosesApi.getToday(),
        cashClosesApi.getHistory(),
      ]);
      setSummary(rep);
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
      await cashClosesApi.close(data);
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

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">
        Cargando estado de caja del día...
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
            S/ {Number(summary?.totalSales || 0).toFixed(2)}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <TrendingDown className="w-3.5 h-3.5 text-rose-500" /> Gastos Hoy
          </div>
          <p className="text-2xl font-bold text-rose-600 mt-1">
            S/ {Number(summary?.totalExpenses || 0).toFixed(2)}
          </p>
        </div>

        <div className="bg-slate-900 text-white p-4 rounded-2xl">
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <Wallet className="w-4 h-4" /> Esperado en Cajón
          </div>
          <p className="text-2xl font-bold mt-1">
            S/ {Number(cashStatus?.expectedCashInDrawer || 0).toFixed(2)}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Yape hoy: S/ {Number(summary?.transferNet || 0).toFixed(2)}
          </p>
        </div>
      </div>

      <CashCloseSection
        cashStatus={cashStatus}
        history={closeHistory}
        onCloseRegister={handleCloseRegister}
      />
    </div>
  );
}
