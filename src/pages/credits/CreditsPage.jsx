import { useEffect, useState } from 'react';
import { HandCoins, UserPlus, CheckCircle2, Wallet } from 'lucide-react';
import { customersApi } from '../../services/api';

export default function CreditsPage() {
  const [customers, setCustomers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', notes: '' });
  const [payForm, setPayForm] = useState({ amount: '', paymentMethod: 'CASH', notes: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    setLoading(true);
    try {
      const list = await customersApi.getAll();
      setCustomers(list);
      if (list.length > 0 && !selectedId) {
        const firstDebtor = list.find((c) => Number(c.pendingBalance) > 0) || list[0];
        setSelectedId(firstDebtor.id);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCustomer(e) {
    e.preventDefault();
    if (!newCustomer.name.trim()) return;
    setMessage(null);
    try {
      const created = await customersApi.create(newCustomer);
      setNewCustomer({ name: '', phone: '', notes: '' });
      await loadCustomers();
      setSelectedId(created.id);
      setMessage({ type: 'success', text: `Cliente "${created.name}" registrado.` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function handlePay(e) {
    e.preventDefault();
    if (!selectedId || !payForm.amount) return;
    if (selected && Number(payForm.amount) > Number(selected.pendingBalance)) {
      setMessage({
        type: 'error',
        text: `El monto (S/ ${Number(payForm.amount).toFixed(2)}) no puede ser mayor a la deuda pendiente (S/ ${Number(selected.pendingBalance).toFixed(2)}).`,
      });
      return;
    }
    setMessage(null);
    try {
      const updated = await customersApi.pay(selectedId, {
        amount: Number(payForm.amount),
        paymentMethod: payForm.paymentMethod,
        notes: payForm.notes.trim() || null,
      });
      setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setPayForm({ amount: '', paymentMethod: 'CASH', notes: '' });
      setMessage({
        type: 'success',
        text: `¡Abono registrado! Saldo pendiente de ${updated.name}: S/ ${Number(updated.pendingBalance).toFixed(2)}`,
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  const totalOwed = customers.reduce((sum, c) => sum + Number(c.pendingBalance || 0), 0);
  const selected = customers.find((c) => c.id === selectedId) || null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-800 uppercase">Total por Cobrar (Fiados)</p>
            <p className="text-3xl font-extrabold text-amber-900 mt-1">S/ {totalOwed.toFixed(2)}</p>
          </div>
          <HandCoins className="w-10 h-10 text-amber-500" />
        </div>

        <form onSubmit={handleCreateCustomer} className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
          <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-indigo-600" /> Registrar Nuevo Cliente para Fiados
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-sm">
            <input
              type="text"
              required
              placeholder="Nombre completo *"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Teléfono / WhatsApp"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              placeholder="Referencia (ej. Vecina)"
              value={newCustomer.notes}
              onChange={(e) => setNewCustomer({ ...newCustomer, notes: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer"
            >
              + Agregar Cliente
            </button>
          </div>
        </form>
      </div>

      {message && (
        <div
          className={`p-3 rounded-xl text-sm flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-slate-400 text-sm">Cargando clientes...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 h-fit">
            <h3 className="font-bold text-slate-800 pb-2 border-b border-slate-100">
              Clientes ({customers.length})
            </h3>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {customers.map((c) => {
                const pending = Number(c.pendingBalance || 0);
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full text-left py-3 px-3 rounded-xl flex items-center justify-between transition cursor-pointer ${
                      selectedId === c.id ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.phone || c.notes || 'Sin teléfono'}</p>
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        pending > 0 ? 'text-amber-600' : 'text-emerald-600'
                      }`}
                    >
                      S/ {pending.toFixed(2)}
                    </span>
                  </button>
                );
              })}
              {customers.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-6">Aún no hay clientes registrados.</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {selected ? (
              <>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{selected.name}</h3>
                      <p className="text-xs text-slate-500">
                        Total fiado: S/ {Number(selected.totalCreditSales).toFixed(2)} • Total abonado: S/{' '}
                        {Number(selected.totalPaid).toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">Deuda Pendiente</span>
                      <span className="text-2xl font-extrabold text-amber-600">
                        S/ {Number(selected.pendingBalance).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handlePay} className="space-y-2 bg-emerald-50/70 border border-emerald-200 p-3 rounded-xl">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-900">Registrar Cobro / Abono</span>
                      {Number(selected.pendingBalance) > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPayForm((prev) => ({
                              ...prev,
                              amount: String(Number(selected.pendingBalance).toFixed(2)),
                            }))
                          }
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Pagar Todo (S/ {Number(selected.pendingBalance).toFixed(2)})
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-sm">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={Number(selected.pendingBalance) > 0 ? Number(selected.pendingBalance) : undefined}
                        required
                        placeholder="Monto abono S/"
                        value={payForm.amount}
                        onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                        className="px-3 py-2 bg-white border border-emerald-300 rounded-lg"
                      />
                      <select
                        value={payForm.paymentMethod}
                        onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                        className="px-3 py-2 bg-white border border-emerald-300 rounded-lg"
                      >
                        <option value="CASH">Efectivo</option>
                        <option value="TRANSFER">Yape / Transf.</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Nota (opc.)"
                        value={payForm.notes}
                        onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                        className="px-3 py-2 bg-white border border-emerald-300 rounded-lg"
                      />
                      <button
                        type="submit"
                        disabled={Number(selected.pendingBalance) <= 0}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Wallet className="w-4 h-4" /> Cobrar Abono
                      </button>
                    </div>
                  </form>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                    <h4 className="font-bold text-sm text-slate-800">Compras Fiadas</h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                      {selected.creditSales.map((s) => (
                        <div key={s.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                          <div className="flex justify-between font-semibold text-slate-800 mb-1">
                            <span>Ticket #{s.id} • {new Date(s.saleDate).toLocaleDateString('es-PE')}</span>
                            <span className="text-amber-700">S/ {Number(s.total).toFixed(2)}</span>
                          </div>
                          {s.items.map((it) => (
                            <p key={it.id} className="text-slate-600">
                              • {it.quantity} x {it.description} (S/ {Number(it.subtotal).toFixed(2)})
                            </p>
                          ))}
                        </div>
                      ))}
                      {selected.creditSales.length === 0 && (
                        <p className="text-slate-400 text-center py-4">Sin compras fiadas.</p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
                    <h4 className="font-bold text-sm text-slate-800">Historial de Abonos</h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                      {selected.payments.map((p) => (
                        <div key={p.id} className="p-2.5 bg-emerald-50/50 rounded-xl border border-emerald-200 flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-slate-800">
                              {new Date(p.paymentDate).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })} • {p.paymentMethod}
                            </p>
                            <p className="text-slate-500">
                              Cobró: {p.receivedByName} {p.notes ? `• ${p.notes}` : ''}
                            </p>
                          </div>
                          <span className="font-bold text-emerald-700">+ S/ {Number(p.amount).toFixed(2)}</span>
                        </div>
                      ))}
                      {selected.payments.length === 0 && (
                        <p className="text-slate-400 text-center py-4">Sin abonos registrados aún.</p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-400 text-sm">
                Selecciona un cliente para ver su detalle de fiados y registrar cobros.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
