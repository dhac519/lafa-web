import { Wallet } from 'lucide-react';

export default function SummaryCards({ summary }) {
  if (!summary) return null;

  return (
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
  );
}
