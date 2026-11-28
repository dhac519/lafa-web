import { useState } from 'react';
import { Store, ShoppingCart, Package, BarChart3, Users, LogOut } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import PosPage from './pages/PosPage';
import CatalogPage from './pages/CatalogPage';
import MovementsPage from './pages/MovementsPage';
import UsersPage from './pages/UsersPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lafa_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('pos');

  function handleLogout() {
    localStorage.removeItem('lafa_token');
    localStorage.removeItem('lafa_user');
    setUser(null);
  }

  if (!user) {
    return <LoginPage onLoginSuccess={(userData) => setUser(userData)} />;
  }

  const tabs = [
    { id: 'pos', label: 'Caja (POS)', icon: ShoppingCart },
    { id: 'catalog', label: 'Cuadernos y Stock', icon: Package },
    { id: 'movements', label: 'Caja y Reportes', icon: BarChart3 },
    ...(user.role === 'ADMIN' ? [{ id: 'users', label: 'Usuarios', icon: Users }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Barra Superior */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 text-white rounded-xl flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900">LAFA</span>
              <span className="hidden sm:inline text-xs text-slate-500 ml-2">
                Sistema de Tienda
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">{user.name}</p>
              <p className="text-xs text-indigo-600 font-medium">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 pb-24 md:pb-8">
        {activeTab === 'pos' && <PosPage />}
        {activeTab === 'catalog' && <CatalogPage user={user} />}
        {activeTab === 'movements' && <MovementsPage user={user} />}
        {activeTab === 'users' && user.role === 'ADMIN' && <UsersPage />}
      </main>

      {/* Navegación Inferior Móvil */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-2 z-30">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 text-xs font-medium ${
                activeTab === t.id ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              {t.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
