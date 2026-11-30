import { useState } from 'react';
import { UserPlus } from 'lucide-react';

export default function UserForm({ loading, onCreateUser }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('SELLER');

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCreateUser({ name, email, password, role });
    if (ok) {
      setName('');
      setEmail('');
      setPassword('');
      setRole('SELLER');
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <UserPlus className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg text-slate-800">Crear Cuenta de Vendedor o Administrador</h2>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre completo"
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="text"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Usuario o Correo (ej. ana)"
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña (mín. 6)"
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
        >
          <option value="SELLER">SELLER (Vendedor)</option>
          <option value="ADMIN">ADMIN (Dueña / Admin)</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-semibold rounded-lg cursor-pointer"
        >
          {loading ? 'Creando...' : 'Crear Usuario'}
        </button>
      </form>
    </div>
  );
}
