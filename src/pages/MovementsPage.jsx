import { useEffect, useState } from 'react';
import { BarChart3, ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react';
import { movementsApi, notebooksApi, reportsApi } from '../services/api';

export default function MovementsPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [movements, setMovements] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  // Form Movimiento
  const [notebookId, setNotebookId] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [nbs, movPage] = await Promise.all([
        notebooksApi.getAll(),
        movementsApi.getAll(),
      ]);
      setNotebooks(nbs);
      setMovements(movPage.content || []);
      if (nbs.length > 0 && !notebookId) setNotebookId(String(nbs[0].id));

      if (isAdmin) {
        const rep = await reportsApi.getSummary();
        setSummary(rep);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateMovement(e) {
    e.preventDefault();
    setError('');
    try {
      await movementsApi.create({
        notebookId: Number(notebookId),
        type,
        amount: Number(amount),
        paymentMethod,
        description,
      });
      setAmount('');
      setDescription('');
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Resumen Financiero (Solo ADMIN) */}
      {isAdmin && summary && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Ventas Hoy</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                S/ {Number(summary.totalSales).toFixed(2)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Otros Ingresos</p>
              <p className="text-2xl font-bold text-indigo-600 mt-1">
                S/ {Number(summary.totalOtherIncome).toFixed(2)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <p className="text-xs font-medium text-slate-500">Egresos / Gastos</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                S/ {Number(summary.totalExpenses).toFixed(2)}
              </p>
            </div>
            <div className="bg-slate-900 text-white p-4 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Wallet className="w-4 h-4" /> Balance Neto Hoy
              </div>
              <p className="text-2xl font-bold mt-1">
                S/ {Number(summary.netBalance).toFixed(2)}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Efectivo: S/ {Number(summary.cashNet).toFixed(2)} | Yape: S/ {Number(summary.transferNet).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Desglose por Cuaderno */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-lg text-slate-800">Resumen por Cuaderno (Hoy)</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
                  <tr>
                    <th className="py-2 px-3">Cuaderno</th>
                    <th className="py-2 px-3">Ventas</th>
                    <th className="py-2 px-3">Otros Ingresos</th>
                    <th className="py-2 px-3">Gastos</th>
                    <th className="py-2 px-3">Neto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.byNotebook.map((nb) => (
                    <tr key={nb.notebookId}>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{nb.notebookName}</td>
                      <td className="py-2.5 px-3 text-emerald-600">S/ {Number(nb.salesTotal).toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-indigo-600">S/ {Number(nb.otherIncome).toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-rose-600">S/ {Number(nb.expenses).toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-bold">S/ {Number(nb.netTotal).toFixed(2)}</td>
                    </tr>
                  ))}
                  {summary.byNotebook.length === 0 && (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-slate-400">
                        Sin movimientos registrados el día de hoy.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Registrar Nuevo Movimiento */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h2 className="font-bold text-lg text-slate-800">Registrar Ingreso o Gasto (Proveedor / Caja)</h2>
        <form onSubmit={handleCreateMovement} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            required
            value={notebookId}
            onChange={(e) => setNotebookId(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>{nb.name}</option>
            ))}
          </select>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="EXPENSE">Egreso / Gasto</option>
            <option value="INCOME">Ingreso Extra</option>
          </select>

          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Monto S/"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />

          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="CASH">Efectivo</option>
            <option value="TRANSFER">Yape / Transf.</option>
            <option value="CARD">Tarjeta</option>
          </select>

          <div className="flex gap-2">
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Compra 2 cajas helado"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>

      {/* Historial de Movimientos */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="font-bold text-slate-800 mb-3">Últimos Movimientos</h3>
        <div className="space-y-2">
          {movements.map((m) => (
            <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-3">
                {m.type === 'INCOME' ? (
                  <ArrowUpCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <ArrowDownCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <div>
                  <p className="font-semibold text-sm text-slate-800">{m.description}</p>
                  <p className="text-xs text-slate-500">
                    {m.notebookName} • {m.paymentMethod} • por {m.userName}
                  </p>
                </div>
              </div>
              <span
                className={`font-bold ${
                  m.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {m.type === 'INCOME' ? '+' : '-'} S/ {Number(m.amount).toFixed(2)}
              </span>
            </div>
          ))}
          {movements.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">No hay movimientos registrados.</p>
          )}
        </div>
      </div>
    </div>
  );
}
