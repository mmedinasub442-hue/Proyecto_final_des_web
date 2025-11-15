import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Package, TrendingUp, Search, AlertCircle, Eye, BarChart as BarChart3 } from 'lucide-react';
import { Link } from '../../components/Router';

interface TopProduct {
  id: string;
  name: string;
  slug: string;
  view_count: number;
}

interface TopSearch {
  query: string;
  count: number;
}

interface NoResultSearch {
  query: string;
  count: number;
}

export function DashboardPage() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    publishedProducts: 0,
    productsOnOffer: 0,
    totalSearches: 0
  });
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [topSearches, setTopSearches] = useState<TopSearch[]>([]);
  const [noResultSearches, setNoResultSearches] = useState<NoResultSearch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);

    const [
      { count: totalProducts },
      { count: publishedProducts },
      { count: productsOnOffer },
      { count: totalSearches },
      { data: topProductsData },
      topSearchesResult,
      noResultSearchesResult
    ] = await Promise.all([
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('status', 'Publicado'),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_on_offer', true),
      supabase.from('search_logs').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('id, name, slug, view_count').order('view_count', { ascending: false }).limit(10),
      supabase.from('search_logs').select('query').gt('results_count', 0),
      supabase.from('search_logs').select('query').eq('results_count', 0)
    ]);

    setStats({
      totalProducts: totalProducts || 0,
      publishedProducts: publishedProducts || 0,
      productsOnOffer: productsOnOffer || 0,
      totalSearches: totalSearches || 0
    });

    setTopProducts(topProductsData || []);

    if (topSearchesResult.data) {
      const searchCounts = topSearchesResult.data.reduce((acc: Record<string, number>, { query }) => {
        acc[query] = (acc[query] || 0) + 1;
        return acc;
      }, {});
      const sorted = Object.entries(searchCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([query, count]) => ({ query, count }));
      setTopSearches(sorted);
    }

    if (noResultSearchesResult.data) {
      const searchCounts = noResultSearchesResult.data.reduce((acc: Record<string, number>, { query }) => {
        acc[query] = (acc[query] || 0) + 1;
        return acc;
      }, {});
      const sorted = Object.entries(searchCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([query, count]) => ({ query, count }));
      setNoResultSearches(sorted);
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Resumen general de tu tienda TRX Motors</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Package className="text-blue-600" size={24} />}
          title="Total Productos"
          value={stats.totalProducts}
          bgColor="bg-blue-50"
        />
        <StatCard
          icon={<Eye className="text-green-600" size={24} />}
          title="Publicados"
          value={stats.publishedProducts}
          bgColor="bg-green-50"
        />
        <StatCard
          icon={<TrendingUp className="text-purple-600" size={24} />}
          title="En Oferta"
          value={stats.productsOnOffer}
          bgColor="bg-purple-50"
        />
        <StatCard
          icon={<Search className="text-orange-600" size={24} />}
          title="Búsquedas"
          value={stats.totalSearches}
          bgColor="bg-orange-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Productos Más Vistos</h2>
            <TrendingUp className="text-red-600" size={24} />
          </div>

          {topProducts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hay datos disponibles</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div key={product.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/producto/${product.slug}`} className="font-medium text-gray-900 hover:text-red-600 line-clamp-1">
                      {product.name}
                    </Link>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Eye size={16} />
                    <span>{product.view_count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Búsquedas Populares</h2>
            <Search className="text-blue-600" size={24} />
          </div>

          {topSearches.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hay datos disponibles</p>
          ) : (
            <div className="space-y-3">
              {topSearches.map((search, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-900">{search.query}</span>
                  </div>
                  <span className="text-sm text-gray-600">{search.count} búsquedas</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {noResultSearches.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center space-x-3 mb-6">
            <AlertCircle className="text-orange-600" size={24} />
            <h2 className="text-xl font-bold text-gray-900">Búsquedas Sin Resultados</h2>
          </div>
          <p className="text-gray-600 mb-4">
            Estos productos fueron buscados pero no se encontraron. Considera agregarlos a tu inventario.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {noResultSearches.map((search, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <span className="font-medium text-gray-900">{search.query}</span>
                <span className="text-sm text-orange-600">{search.count} veces</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/productos?action=new"
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm"
          >
            <Package size={20} />
            <span>Crear Producto</span>
          </Link>
          <Link
            href="/admin/productos"
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm"
          >
            <Package size={20} />
            <span>Ver Productos</span>
          </Link>
          <Link
            href="/admin/analiticas"
            className="flex items-center justify-center space-x-2 px-6 py-4 bg-white/20 hover:bg-white/30 rounded-lg transition-colors backdrop-blur-sm"
          >
            <BarChart3 size={20} />
            <span>Ver Analíticas</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, bgColor }: {
  icon: React.ReactNode;
  title: string;
  value: number;
  bgColor: string;
}) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-gray-600 text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
