import { Users, Shield, UserCheck, UserX, KeyRound } from 'lucide-react';

export default function UserTable({ users, onToggle, onChangePassword }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg text-slate-800">Usuarios del Sistema</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
            <tr>
              <th className="py-2.5 px-3">Nombre</th>
              <th className="py-2.5 px-3">Correo</th>
              <th className="py-2.5 px-3">Rol</th>
              <th className="py-2.5 px-3">Estado</th>
              <th className="py-2.5 px-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 font-semibold text-slate-800">{u.name}</td>
                <td className="py-2.5 px-3 text-slate-600">{u.email}</td>
                <td className="py-2.5 px-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${
                      u.role === 'ADMIN'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <Shield className="w-3 h-3" /> {u.role}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  {u.active ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                      <UserCheck className="w-4 h-4" /> Activo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-600 font-medium">
                      <UserX className="w-4 h-4" /> Inactivo
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => onChangePassword(u)}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-indigo-200 text-indigo-700 hover:bg-indigo-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Clave
                    </button>
                    <button
                      onClick={() => onToggle(u.id)}
                      className="text-xs font-semibold px-3 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 cursor-pointer"
                    >
                      {u.active ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
