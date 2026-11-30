import { useState } from 'react';
import { BookOpen, Plus, Pencil, Trash2, Check, X } from 'lucide-react';

export default function NotebookSection({
  notebooks,
  isAdmin,
  onCreateNotebook,
  onUpdateNotebook,
  onDeleteNotebook,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCreateNotebook({ name, description });
    if (ok) {
      setName('');
      setDescription('');
    }
  }

  function startEdit(nb) {
    setEditingId(nb.id);
    setEditName(nb.name || '');
    setEditDesc(nb.description || '');
  }

  async function handleSaveEdit(id) {
    if (!editName.trim()) return;
    const ok = await onUpdateNotebook(id, { name: editName, description: editDesc });
    if (ok) setEditingId(null);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg text-slate-800">Cuadernos de la Tienda</h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {notebooks.map((nb) =>
          editingId === nb.id ? (
            <div key={nb.id} className="flex flex-wrap items-center gap-1.5 bg-indigo-50 border border-indigo-300 rounded-xl p-1.5">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Nombre"
                className="px-2 py-1 text-xs bg-white border border-indigo-200 rounded-lg"
              />
              <input
                type="text"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Descripción"
                className="px-2 py-1 text-xs bg-white border border-indigo-200 rounded-lg"
              />
              <button
                type="button"
                onClick={() => handleSaveEdit(nb.id)}
                className="p-1 text-emerald-600 hover:bg-emerald-100 rounded cursor-pointer"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="p-1 text-slate-500 hover:bg-slate-200 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span
              key={nb.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl text-sm font-semibold"
            >
              <span>{nb.name}</span>
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => startEdit(nb)}
                    title="Editar cuaderno"
                    className="text-indigo-500 hover:text-indigo-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNotebook(nb)}
                    title="Eliminar cuaderno"
                    className="text-rose-400 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </span>
          )
        )}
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
