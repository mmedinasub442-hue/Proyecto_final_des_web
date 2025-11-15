import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from '../components/Router';
import { Tag } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  offer_price: number | null;
  offer_percentage: number | null;
  images: string[];
  brand: { name: string } | null;
  is_on_offer: boolean;
}

export function OffersPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('id, name, slug, price, offer_price, offer_percentage, images, is_on_offer, brand:brands(name)')
        .eq('is_on_offer', true)
        .eq('status', 'Publicado')
        .order('updated_at', { ascending: false }); // o view_count, como prefieras

      if (!error) setProducts(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const getDiscountPct = (p: Product) => {
    if (p.offer_percentage != null) return Math.round(p.offer_percentage);
    if (p.offer_price != null && p.price > 0) {
      const pct = ((p.price - p.offer_price) / p.price) * 100;
      return Math.round(pct);
    }
    return 0;
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-16 px-4 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      <div className="flex items-center space-x-3 mb-6">
        <Tag className="text-red-600" size={28} />
        <h1 className="text-3xl font-bold">Ofertas</h1>
      </div>

      {products.length === 0 ? (
        <p className="text-gray-600">No hay productos en oferta por el momento.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(p => {
            const pct = getDiscountPct(p);
            return (
              <Link
                key={p.id}
                href={`/producto/${p.slug}`}
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-200"
              >
                <div className="aspect-square bg-gray-100 flex items-center justify-center p-4 relative">
                  {p.images && p.images.length > 0 ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <div className="text-gray-400 text-6xl">📦</div>
                  )}

                  {/* Sello OFERTA */}
                  <div className="absolute top-2 right-2">
                    <div className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      OFERTA
                    </div>
                    {/* Porcentaje debajo del sello */}
                    {pct > 0 && (
                      <div className="mt-1 bg-white text-red-600 px-2 py-0.5 rounded-full text-[11px] font-semibold text-center shadow">
                        -{pct}%
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  {p.brand?.name && (
                    <div className="text-xs text-gray-500 mb-1">{p.brand.name}</div>
                  )}
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{p.name}</h3>

                  <div className="flex items-center space-x-2">
                    {p.offer_price != null ? (
                      <>
                        <span className="text-xl font-bold text-red-600">Q{p.offer_price.toFixed(2)}</span>
                        <span className="text-sm text-gray-400 line-through">Q{p.price.toFixed(2)}</span>
                      </>
                    ) : (
                      <span className="text-xl font-bold text-gray-900">Q{p.price.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
