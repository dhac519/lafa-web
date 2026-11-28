import { AlertTriangle } from 'lucide-react';

export default function StockAlerts({ alerts }) {
  const hasLowStock = alerts.lowStockProducts?.length > 0;
  const hasExpiring = alerts.expiringSoonProducts?.length > 0;

  if (!hasLowStock && !hasExpiring) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
      <div className="flex items-center gap-2 text-amber-800 font-bold">
        <AlertTriangle className="w-5 h-5" />
        <span>Alertas de Almacén y Reposición</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        {hasLowStock && (
          <div>
            <p className="font-semibold text-amber-900 mb-1">Por agotar (Stock bajo):</p>
            <ul className="list-disc pl-5 text-amber-800 space-y-0.5">
              {alerts.lowStockProducts.map((p) => (
                <li key={p.id}>
                  {p.name} — queda {p.stock} {p.unit} (mín. {p.minStock})
                </li>
              ))}
            </ul>
          </div>
        )}
        {hasExpiring && (
          <div>
            <p className="font-semibold text-amber-900 mb-1">Próximos a vencer (15 días):</p>
            <ul className="list-disc pl-5 text-amber-800 space-y-0.5">
              {alerts.expiringSoonProducts.map((p) => (
                <li key={p.id}>
                  {p.name} — vence el {p.expirationDate}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
