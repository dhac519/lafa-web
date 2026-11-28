import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

export default function MovementList({ movements }) {
  return (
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
  );
}
