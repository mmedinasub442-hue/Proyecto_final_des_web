import { useEffect, useState } from 'react';
import { Search, ArrowRight, Tag, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Link, useRouter } from '../components/Router';
import { logProductClick } from '../utils/analytics';
import ChatbotWidget from '../components/ChatbotWidget';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  offer_price: number | null;
  is_on_offer: boolean;
  images: string[];
  brand: { name: string } | null;
}

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [offerProducts, setOfferProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { navigate } = useRouter();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const { data: featured } = await supabase
      .from('products')
      .select('*, brand:brands(name)')
      .eq('status', 'Publicado')
      .order('view_count', { ascending: false })
      .limit(8);

    const { data: offers } = await supabase
      .from('products')
      .select('*, brand:brands(name)')
      .eq('status', 'Publicado')
      .eq('is_on_offer', true)
      .limit(4);

    setFeaturedProducts(featured || []);
    setOfferProducts(offers || []);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      // Navegación SPA con tu Router (sin recargar)
      navigate(`/catalogo?q=${encodeURIComponent(q)}`);
    }
  };

  const categories = [
    { name: 'Motor', slug: 'motor', icon: '⚙️' },
    { name: 'Frenos', slug: 'frenos', icon: '🛑' },
    { name: 'Eléctrico', slug: 'electrico', icon: '⚡' },
    { name: 'Accesorios', slug: 'accesorios', icon: '🔧' }
  ];

  return (
    <div>
      <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-red-900 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Repuestos y Accesorios para tu Motocicleta
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Encuentra todo lo que necesitas en Taxisco, Santa Rosa
            </p>

            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex items-center bg-white rounded-full overflow-hidden shadow-2xl">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar repuestos, accesorios, marcas..."
                  className="flex-1 px-6 py-4 text-gray-900 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-8 py-4 bg-red-600 hover:bg-red-700 transition-colors"
                >
                  <Search size={24} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8 text-center">Categorías</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(category => (
              <Link
                key={category.slug}
                // Ahora usa q=<Nombre> para precargar el filtro en CatalogPage
                href={`/catalogo?q=${encodeURIComponent(category.name)}`}
                className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-200 text-center"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {offerProducts.length > 0 && (
        <section className="py-16 bg-gradient-to-r from-red-600 to-red-700">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <Tag className="text-white" size={32} />
                <h2 className="text-3xl font-bold text-white">Ofertas Especiales</h2>
              </div>
              <Link
                href="/ofertas"
                className="flex items-center space-x-2 text-white hover:underline"
              >
                <span>Ver todas</span>
                <ArrowRight size={20} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {offerProducts.map(product => (
                <ProductCard key={product.id} product={product} context="home" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-3 mb-8">
            <TrendingUp className="text-red-600" size={32} />
            <h2 className="text-3xl font-bold text-center">Productos Destacados</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} context="home" />
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/catalogo"
              className="inline-flex items-center space-x-2 px-8 py-4 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      {/* Chatbot de asesor (flotante) */}
      <ChatbotWidget />
    </div>
  );
}

function ProductCard({ product, context }: { product: Product; context: string }) {
  const handleClick = () => {
    logProductClick(product.id, context);
  };

  return (
    <Link
      href={`/producto/${product.slug}`}
      onClick={handleClick}
      className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-200"
    >
      <div className="aspect-square bg-gray-100 flex items-center justify-center p-4 relative">
        {product.images && product.images.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-contain"
            loading="lazy"
          />
        ) : (
          <div className="text-gray-400 text-6xl">📦</div>
        )}
        {product.is_on_offer && (
          <div className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
            OFERTA
          </div>
        )}
      </div>

      <div className="p-4">
        {product.brand && (
          <div className="text-xs text-gray-500 mb-1">{product.brand.name}</div>
        )}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.name}</h3>

        <div className="flex items-center space-x-2">
          {product.is_on_offer && product.offer_price ? (
            <>
              <span className="text-xl font-bold text-red-600">
                Q{product.offer_price.toFixed(2)}
              </span>
              <span className="text-sm text-gray-400 line-through">
                Q{product.price.toFixed(2)}
              </span>
            </>
          ) : (
            <span className="text-xl font-bold text-gray-900">
              Q{product.price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
