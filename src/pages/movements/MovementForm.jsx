import { useEffect, useState } from 'react';

export default function MovementForm({ notebooks, onCreateMovement }) {
  const [notebookId, setNotebookId] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (notebooks.length > 0 && !notebookId) {
      setNotebookId(String(notebooks[0].id));
    }
  }, [notebooks]);

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCreateMovement({
      notebookId: Number(notebookId),
      type,
      amount: Number(amount),
      paymentMethod,
      description,
    });
    if (ok) {
      setAmount('');
      setDescription('');
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <h2 className="font-bold text-lg text-slate-800">Registrar Ingreso o Gasto (Proveedor / Caja)</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
  );
}
