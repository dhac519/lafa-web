import { BarChart3 } from 'lucide-react';

export default function NotebookSummaryTable({ byNotebook }) {
  return (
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
            {byNotebook.map((nb) => (
              <tr key={nb.notebookId}>
                <td className="py-2.5 px-3 font-semibold text-slate-800">{nb.notebookName}</td>
                <td className="py-2.5 px-3 text-emerald-600">S/ {Number(nb.salesTotal).toFixed(2)}</td>
                <td className="py-2.5 px-3 text-indigo-600">S/ {Number(nb.otherIncome).toFixed(2)}</td>
                <td className="py-2.5 px-3 text-rose-600">S/ {Number(nb.expenses).toFixed(2)}</td>
                <td className="py-2.5 px-3 font-bold">S/ {Number(nb.netTotal).toFixed(2)}</td>
              </tr>
            ))}
            {byNotebook.length === 0 && (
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
  );
}
