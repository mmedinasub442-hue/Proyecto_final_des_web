import { Link } from './Router';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, Package, BarChart3, LogOut, Home } from 'lucide-react';
import { useState } from 'react';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { signOut, user } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      setLoggingOut(true);
      await signOut();
      window.location.href = '/';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/admin" className="flex items-center space-x-2">
                <div className="text-2xl font-bold text-red-500">TRX</div>
                <div className="text-xl font-light">Admin</div>
              </Link>

              <div className="hidden md:flex items-center space-x-6">
                <Link
                  href="/admin"
                  className="flex items-center space-x-2 hover:text-red-500 transition-colors"
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
                <Link
                  href="/admin/productos"
                  className="flex items-center space-x-2 hover:text-red-500 transition-colors"
                >
                  <Package size={18} />
                  <span>Productos</span>
                </Link>
                <Link
                  href="/admin/analiticas"
                  className="flex items-center space-x-2 hover:text-red-500 transition-colors"
                >
                  <BarChart3 size={18} />
                  <span>Analíticas</span>
                </Link>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
              >
                <Home size={18} />
                <span className="hidden md:inline">Ver sitio</span>
              </a>

              <div className="text-sm text-gray-400 hidden md:block">
                {user?.email}
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
              >
                <LogOut size={18} />
                <span>Salir</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
