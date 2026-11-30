import { useState } from 'react';
import { Lock } from 'lucide-react';

export default function CashCloseSection({ cashStatus, history, onCloseRegister }) {
  const [countedCash, setCountedCash] = useState('');
  const [nextDayBase, setNextDayBase] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const withdrawn =
    countedCash !== '' && nextDayBase !== ''
      ? Math.max(0, Number(countedCash) - Number(nextDayBase))
      : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onCloseRegister({
      countedCash: Number(countedCash),
      nextDayBase: Number(nextDayBase),
      notes: notes.trim() || null,
    });
    setSaving(false);
    if (ok) {
      setCountedCash('');
      setNextDayBase('');
      setNotes('');
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-indigo-600" />
          <h2 className="font-bold text-lg text-slate-800">Cierre de Caja y Fondo para Mañana</h2>
        </div>
        {cashStatus && (
          <div className="text-xs bg-indigo-50 text-indigo-800 px-3 py-1.5 rounded-xl font-medium">
            Fondo inicial (de ayer): <b>S/ {Number(cashStatus.openingBalance).toFixed(2)}</b> •{' '}
            Efectivo esperado en cajón: <b>S/ {Number(cashStatus.expectedCashInDrawer).toFixed(2)}</b>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm items-end">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Efectivo contado en cajón S/ *
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={countedCash}
            onChange={(e) => setCountedCash(e.target.value)}
            placeholder="Ej. 250.00"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Sencillo que queda para mañana S/ *
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={nextDayBase}
            onChange={(e) => setNextDayBase(e.target.value)}
            placeholder="Ej. 50.00"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Nota de cierre (opcional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. Todo cuadrado"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg cursor-pointer"
        >
          {saving ? 'Cerrando...' : 'Cerrar Caja Hoy'}
        </button>
      </form>

      {withdrawn != null && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800">
          Efectivo que retira / guarda la dueña hoy: <b>S/ {withdrawn.toFixed(2)}</b> (y quedan{' '}
          <b>S/ {Number(nextDayBase).toFixed(2)}</b> para abrir mañana).
        </div>
      )}

      {history.length > 0 && (
        <div className="pt-2 overflow-x-auto">
          <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Últimos Cierres</p>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 border-b">
              <tr>
                <th className="py-2 px-2">Fecha</th>
                <th className="py-2 px-2">Caja / Cuaderno</th>
                <th className="py-2 px-2">Inicio (Ayer)</th>
                <th className="py-2 px-2">Esperado</th>
                <th className="py-2 px-2">Contado</th>
                <th className="py-2 px-2">Retirado</th>
                <th className="py-2 px-2">Fondo Mañana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((c) => (
                <tr key={c.id}>
                  <td className="py-2 px-2 font-medium">{c.closeDate}</td>
                  <td className="py-2 px-2 font-semibold text-indigo-700">{c.notebookName || 'General'}</td>
                  <td className="py-2 px-2">S/ {Number(c.openingBalance).toFixed(2)}</td>
                  <td className="py-2 px-2">S/ {Number(c.expectedCash).toFixed(2)}</td>
                  <td className="py-2 px-2 font-semibold">S/ {Number(c.countedCash).toFixed(2)}</td>
                  <td className="py-2 px-2 text-emerald-600 font-bold">
                    S/ {Number(c.withdrawnAmount).toFixed(2)}
                  </td>
                  <td className="py-2 px-2 text-indigo-600 font-bold">
                    S/ {Number(c.nextDayBase).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
