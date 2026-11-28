import { useState } from 'react';
import { ShoppingCart, ReceiptText, HandCoins, Package, Truck, Lock, LayoutDashboard, Users } from 'lucide-react';
import Navbar from './components/Navbar';
import LoginPage from './pages/auth/LoginPage';
import PosPage from './pages/pos/PosPage';
import SalesPage from './pages/sales/SalesPage';
import CreditsPage from './pages/credits/CreditsPage';
import CatalogPage from './pages/catalog/CatalogPage';
import BatchRestockPage from './pages/restock/BatchRestockPage';
import MovementsPage from './pages/movements/MovementsPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import UsersPage from './pages/users/UsersPage';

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
    { id: 'sales', label: 'Ventas', icon: ReceiptText },
    { id: 'credits', label: 'Fiados', icon: HandCoins },
    { id: 'catalog', label: 'Cuadernos y Stock', icon: Package },
    ...(user.role === 'ADMIN' ? [{ id: 'restock', label: 'Compras (Boletas)', icon: Truck }] : []),
    ...(user.role === 'ADMIN' ? [{ id: 'movements', label: 'Caja y Cierre', icon: Lock }] : []),
    ...(user.role === 'ADMIN' ? [{ id: 'dashboard', label: 'Dashboard Global', icon: LayoutDashboard }] : []),
    ...(user.role === 'ADMIN' ? [{ id: 'users', label: 'Usuarios', icon: Users }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      <Navbar
        user={user}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 pb-24 md:pb-8">
        {activeTab === 'pos' && <PosPage />}
        {activeTab === 'sales' && <SalesPage user={user} />}
        {activeTab === 'credits' && <CreditsPage />}
        {activeTab === 'catalog' && <CatalogPage user={user} />}
        {activeTab === 'restock' && user.role === 'ADMIN' && <BatchRestockPage />}
        {activeTab === 'movements' && <MovementsPage user={user} />}
        {activeTab === 'dashboard' && user.role === 'ADMIN' && <DashboardPage />}
        {activeTab === 'users' && user.role === 'ADMIN' && <UsersPage />}
      </main>
    </div>
  );
}
