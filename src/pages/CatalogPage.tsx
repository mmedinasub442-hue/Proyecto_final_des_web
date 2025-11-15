import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Link } from '../components/Router';
import { logSearch, logProductClick } from '../utils/analytics';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  offer_price: number | null;
  is_on_offer: boolean;
  images: string[];
  brand: { id: string; name: string } | null;
  category: { id: string; name: string } | null;
}

interface Brand {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

export function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showOffers, setShowOffers] = useState(false);
  const [sortBy, setSortBy] = useState('recent');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setSearchQuery(q);

    loadBrandsAndCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [searchQuery, selectedBrands, selectedCategories, showOffers, sortBy]);

  const loadBrandsAndCategories = async () => {
    const { data: brandsData } = await supabase
      .from('brands')
      .select('*')
      .order('name');

    const { data: categoriesData } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    setBrands(brandsData || []);
    setCategories(categoriesData || []);
  };

  const loadProducts = async () => {
    let query = supabase
      .from('products')
      .select('*, brand:brands(id, name), category:categories(id, name)')
      .eq('status', 'Publicado');

    if (searchQuery) {
      const searchTerm = `%${searchQuery.toLowerCase()}%`;
      query = query.or(`name.ilike.${searchTerm},sku.ilike.${searchTerm}`);
    }

    if (selectedBrands.length > 0) {
      query = query.in('brand_id', selectedBrands);
    }

    if (selectedCategories.length > 0) {
      query = query.in('category_id', selectedCategories);
    }

    if (showOffers) {
      query = query.eq('is_on_offer', true);
    }

    switch (sortBy) {
      case 'price-low':
        query = query.order('price', { ascending: true });
        break;
      case 'price-high':
        query = query.order('price', { ascending: false });
        break;
      case 'popular':
        query = query.order('view_count', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }

    const { data } = await query;
    setProducts(data || []);

    if (searchQuery) {
      logSearch(searchQuery, data?.length || 0);
    }
  };

  const toggleBrand = (brandId: string) => {
    setSelectedBrands(prev =>
      prev.includes(brandId)
        ? prev.filter(id => id !== brandId)
        : [...prev, brandId]
    );
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setShowOffers(false);
    setSearchQuery('');
  };

  const activeFiltersCount = selectedBrands.length + selectedCategories.length + (showOffers ? 1 : 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Catálogo de Productos</h1>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="flex items-center bg-white rounded-lg overflow-hidden shadow-sm">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos..."
                  className="flex-1 px-4 py-3 focus:outline-none"
                />
                <button className="px-4 py-3 text-gray-500">
                  <Search size={20} />
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden flex items-center justify-center space-x-2 px-6 py-3 bg-white rounded-lg shadow-sm border border-gray-200"
            >
              <SlidersHorizontal size={20} />
              <span>Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          <aside className={`md:w-64 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-lg">Filtros</h2>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-red-600 hover:text-red-700 flex items-center space-x-1"
                  >
                    <X size={16} />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3">Ordenar por</h3>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="recent">Más recientes</option>
                    <option value="popular">Más vistos</option>
                    <option value="price-low">Precio: menor a mayor</option>
                    <option value="price-high">Precio: mayor a menor</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showOffers}
                      onChange={(e) => setShowOffers(e.target.checked)}
                      className="w-4 h-4 text-red-600 focus:ring-red-500 rounded"
                    />
                    <span className="text-sm">Solo ofertas</span>
                  </label>
                </div>

                <div>
                  <h3 className="font-medium mb-3">Marca</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {brands.map(brand => (
                      <label key={brand.id} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(brand.id)}
                          onChange={() => toggleBrand(brand.id)}
                          className="w-4 h-4 text-red-600 focus:ring-red-500 rounded"
                        />
                        <span className="text-sm">{brand.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-3">Categoría</h3>
                  <div className="space-y-2">
                    {categories.map(category => (
                      <label key={category.id} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(category.id)}
                          onChange={() => toggleCategory(category.id)}
                          className="w-4 h-4 text-red-600 focus:ring-red-500 rounded"
                        />
                        <span className="text-sm">{category.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1">
            <div className="mb-4 text-sm text-gray-600">
              {products.length} producto{products.length !== 1 ? 's' : ''} encontrado{products.length !== 1 ? 's' : ''}
            </div>

            {products.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold mb-2">No se encontraron productos</h3>
                <p className="text-gray-600 mb-4">
                  Intenta ajustar tus filtros o búsqueda
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const handleClick = () => {
    logProductClick(product.id, 'catalog');
  };

  return (
    <Link
      href={`/producto/${product.slug}`}
      onClick={handleClick}
      className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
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
          <div className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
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
