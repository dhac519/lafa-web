import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';

export default function NotebookSection({ notebooks, isAdmin, onCreateNotebook }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCreateNotebook({ name, description });
    if (ok) {
      setName('');
      setDescription('');
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg text-slate-800">Cuadernos de la Tienda</h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {notebooks.map((nb) => (
          <span
            key={nb.id}
            className="px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-sm font-semibold"
          >
            {nb.name}
          </span>
        ))}
        {notebooks.length === 0 && (
          <p className="text-sm text-slate-400">No hay cuadernos creados todavía.</p>
        )}
      </div>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 pt-2">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nuevo cuaderno (ej. Piñatería)"
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción opcional"
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Crear Cuaderno
          </button>
        </form>
      )}
    </div>
  );
}
