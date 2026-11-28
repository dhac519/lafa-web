import { useEffect, useState } from 'react';
import { BarChart3, Wallet, TrendingUp, TrendingDown, HandCoins } from 'lucide-react';
import { customersApi, movementsApi, notebooksApi, reportsApi } from '../../services/api';
import NotebookSummaryTable from '../movements/NotebookSummaryTable';
import MovementForm from '../movements/MovementForm';
import MovementList from '../movements/MovementList';

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export default function DashboardPage() {
  const today = formatDate(new Date());
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [notebooks, setNotebooks] = useState([]);
  const [movements, setMovements] = useState([]);
  const [summary, setSummary] = useState(null);
  const [totalFiados, setTotalFiados] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [startDate, endDate]);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [nbs, movPage, rep, customers] = await Promise.all([
        notebooksApi.getAll(),
        movementsApi.getAll(),
        reportsApi.getSummary(startDate, endDate),
        customersApi.getAll(),
      ]);
      setNotebooks(nbs);
      setMovements(movPage.content || []);
      setSummary(rep);
      setTotalFiados(
        (customers || []).reduce((sum, c) => sum + Number(c.pendingBalance || 0), 0)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(days) {
    const end = new Date();
    const start = new Date();
    if (days === 'month') {
      start.setDate(1);
    } else if (days > 1) {
      start.setDate(end.getDate() - (days - 1));
    }
    setStartDate(formatDate(start));
    setEndDate(formatDate(end));
  }

  async function handleCreateMovement(data) {
    setError('');
    try {
      await movementsApi.create(data);
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  const totalIngresos = Number(summary?.totalSales || 0) + Number(summary?.totalOtherIncome || 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-lg text-slate-800">Dashboard Global de Ingresos y Egresos</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => applyPreset(1)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-700 font-semibold rounded-lg cursor-pointer"
          >
            Hoy
          </button>
          <button
            onClick={() => applyPreset(7)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-700 font-semibold rounded-lg cursor-pointer"
          >
            Últimos 7 días
          </button>
          <button
            onClick={() => applyPreset('month')}
            className="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 text-slate-700 font-semibold rounded-lg cursor-pointer"
          >
            Este Mes
          </button>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg"
          />
          <span className="text-slate-400">a</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-sm">Cargando dashboard global...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <TrendingUp className="w-4 h-4 text-emerald-500" /> Total Ingresos
              </div>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                S/ {totalIngresos.toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Ventas: S/ {Number(summary?.totalSales || 0).toFixed(2)} • Otros/Abonos: S/{' '}
                {Number(summary?.totalOtherIncome || 0).toFixed(2)}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <TrendingDown className="w-4 h-4 text-rose-500" /> Total Egresos / Gastos
              </div>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                S/ {Number(summary?.totalExpenses || 0).toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Compras de boletas + gastos operativos</p>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Wallet className="w-4 h-4" /> Balance Neto
              </div>
              <p className="text-2xl font-bold mt-1">
                S/ {Number(summary?.netBalance || 0).toFixed(2)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Efec: S/ {Number(summary?.cashNet || 0).toFixed(2)} | Yape: S/{' '}
                {Number(summary?.transferNet || 0).toFixed(2)}
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <HandCoins className="w-4 h-4 text-amber-600" /> Fiados por Cobrar
              </div>
              <p className="text-2xl font-bold text-amber-900 mt-1">
                S/ {totalFiados.toFixed(2)}
              </p>
              <p className="text-[11px] text-amber-700 mt-1">Saldo pendiente acumulado</p>
            </div>
          </div>

          <NotebookSummaryTable byNotebook={summary?.byNotebook} />

          <MovementForm notebooks={notebooks} onCreateMovement={handleCreateMovement} />

          <MovementList movements={movements} />
        </>
      )}
    </div>
  );
}
