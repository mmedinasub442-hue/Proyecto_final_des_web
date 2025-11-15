import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Package, Plus, Edit, Trash2, Search, X, Save, Tag } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand_id: string | null;
  category_id: string | null;
  price: number;
  is_on_offer: boolean;
  offer_price: number | null;
  offer_percentage: number | null;
  sku: string;
  compatibility: string[];
  images: string[];
  keywords: string[];
  status: string;
  view_count: number;
  brand?: { name: string } | null;
  category?: { name: string } | null;
}

interface Brand {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

export function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [productsResult, brandsResult, categoriesResult] = await Promise.all([
      supabase.from('products').select('*, brand:brands(name), category:categories(name)').order('created_at', { ascending: false }),
      supabase.from('brands').select('*').order('name'),
      supabase.from('categories').select('*').order('name')
    ]);

    setProducts(productsResult.data || []);
    setBrands(brandsResult.data || []);
    setCategories(categoriesResult.data || []);
    setLoading(false);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleNew = () => {
    setEditingProduct(null);
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`¿Estás seguro de eliminar "${name}"?`)) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (!error) {
        loadData();
      }
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.brand?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Productos</h1>
          <p className="text-gray-600">Crea, edita o elimina productos de tu catálogo</p>
        </div>
        <button
          onClick={handleNew}
          className="flex items-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg hover:shadow-xl"
        >
          <Plus size={20} />
          <span>Nuevo Producto</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center bg-gray-50 rounded-lg overflow-hidden mb-6">
          <Search className="ml-4 text-gray-400" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, SKU o marca..."
            className="flex-1 px-4 py-3 bg-transparent focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Package className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600">No se encontraron productos</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Producto</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">SKU</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Marca</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Precio</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Estado</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map(product => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        {product.images && product.images[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-12 h-12 object-cover rounded" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-gray-400">📦</div>
                        )}
                        <div>
                          <div className="font-medium text-gray-900">{product.name}</div>
                          {product.is_on_offer && (
                            <span className="inline-flex items-center text-xs text-red-600 font-semibold">
                              <Tag size={12} className="mr-1" /> OFERTA
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-600 font-mono text-sm">{product.sku}</td>
                    <td className="py-4 px-4 text-gray-600">{product.brand?.name || '-'}</td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        {product.is_on_offer && product.offer_price ? (
                          <>
                            <span className="font-bold text-red-600">Q{product.offer_price.toFixed(2)}</span>
                            <span className="text-xs text-gray-400 line-through">Q{product.price.toFixed(2)}</span>
                          </>
                        ) : (
                          <span className="font-bold text-gray-900">Q{product.price.toFixed(2)}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        product.status === 'Publicado' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={editingProduct}
          brands={brands}
          categories={categories}
          userId={user?.id || ''}
          onClose={() => {
            setShowModal(false);
            setEditingProduct(null);
          }}
          onSave={() => {
            loadData();
            setShowModal(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}

function ProductModal({ product, brands, categories, userId, onClose, onSave }: {
  product: Product | null;
  brands: Brand[];
  categories: Category[];
  userId: string;
  onClose: () => void;
  onSave: () => void;
}) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    brand_id: product?.brand_id || '',
    category_id: product?.category_id || '',
    price: product?.price || 0,
    is_on_offer: product?.is_on_offer || false,
    offer_price: product?.offer_price ?? null,
    offer_percentage: product?.offer_percentage ?? null,
    sku: product?.sku || '',
    compatibility: product?.compatibility?.join(', ') || '',
    images: product?.images?.join(', ') || '',
    keywords: product?.keywords?.join(', ') || '',
    status: product?.status || 'Publicado'
  });
  const [saving, setSaving] = useState(false);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u')
      .replace(/ñ/g, 'n')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // --- helpers de sync ---
  const syncFromOfferPrice = (offerPriceRaw: number | null) => {
    if (offerPriceRaw === null || isNaN(offerPriceRaw) || formData.price <= 0) {
      setFormData(fd => ({ ...fd, offer_price: null, offer_percentage: null }));
      return;
    }
    const offer_price = Math.max(0, Math.min(offerPriceRaw, formData.price));
    const pct = ((formData.price - offer_price) / formData.price) * 100;
    const offer_percentage = Math.round(pct); // entero (puedes usar toFixed(2) si quieres decimales)
    setFormData(fd => ({
      ...fd,
      offer_price: parseFloat(offer_price.toFixed(2)),
      offer_percentage
    }));
  };

  const syncFromPercentage = (pctRaw: number | null) => {
    if (pctRaw === null || isNaN(pctRaw) || formData.price <= 0) {
      setFormData(fd => ({ ...fd, offer_price: null, offer_percentage: null }));
      return;
    }
    const pct = Math.max(0, Math.min(pctRaw, 100));
    const offer_price = formData.price - (formData.price * (pct / 100));
    setFormData(fd => ({
      ...fd,
      offer_percentage: pct,
      offer_price: parseFloat(offer_price.toFixed(2))
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const slug = generateSlug(formData.name);
    const data = {
      ...formData,
      slug,
      price: parseFloat(formData.price.toString()),
      offer_price: formData.is_on_offer && formData.offer_price != null ? parseFloat(formData.offer_price.toString()) : null,
      offer_percentage: formData.is_on_offer && formData.offer_percentage != null ? parseFloat(formData.offer_percentage.toString()) : null,
      brand_id: formData.brand_id || null,
      category_id: formData.category_id || null,
      compatibility: formData.compatibility.split(',').map(s => s.trim()).filter(Boolean),
      images: formData.images.split(',').map(s => s.trim()).filter(Boolean),
      keywords: formData.keywords.split(',').map(s => s.trim()).filter(Boolean),
      [product ? 'updated_by' : 'created_by']: userId
    };

    const { error } = product
      ? await supabase.from('products').update(data).eq('id', product.id)
      : await supabase.from('products').insert(data);

    if (!error) {
      onSave();
    } else {
      alert('Error al guardar: ' + error.message);
    }

    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {product ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Producto *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Ej: Aceite Castrol 20W-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">SKU *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Ej: CAST-20W50-1L"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="Publicado">Publicado</option>
                <option value="Borrador">Borrador</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Marca</label>
              <select
                value={formData.brand_id}
                onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Sin marca</option>
                {brands.map(brand => (
                  <option key={brand.id} value={brand.id}>{brand.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Sin categoría</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>

            {/* PRECIO REGULAR */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Precio Regular (Q) *</label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => {
                  const price = parseFloat(e.target.value);
                  if (isNaN(price) || price < 0) {
                    // Si el precio es inválido, resetea oferta
                    setFormData(fd => ({ ...fd, price: 0, offer_price: null, offer_percentage: null }));
                    return;
                  }
                  
                  // Actualiza precio
                  setFormData(fd => {
                    const next = { ...fd, price };
                    
                    // Si hay oferta definida por porcentaje, recalcula offer_price
                    if (fd.is_on_offer) {
                      if (fd.offer_percentage != null) {
                        const offer_price = parseFloat((price - (price * (fd.offer_percentage / 100))).toFixed(2));
                        next.offer_price = offer_price;
                      } else if (fd.offer_price != null) {
                        
                        // Si había price de oferta, recalcula porcentaje con el nuevo price base
                        const pct = Math.round(((price - fd.offer_price) / price) * 100);
                        next.offer_percentage = pct;
                      }
                    }
                    return next;
                  });
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="0.00"
              />
            </div>

            {/* TOGGLE OFERTA */}
            <div className="md:col-span-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_on_offer}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setFormData(fd => ({
                      ...fd,
                      is_on_offer: checked,
                      offer_price: checked ? fd.offer_price : null,
                      offer_percentage: checked ? fd.offer_percentage : null
                    }));
                  }}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 rounded"
                />
                <span className="text-sm font-medium text-gray-700">Este producto está en oferta</span>
              </label>
            </div>

            {/* CAMPOS DE OFERTA (sync bidireccional) */}
            {formData.is_on_offer && (
              <>
                {/* Precio en oferta */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Precio en Oferta (Q)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.offer_price ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      const offerPrice = v === '' ? null : parseFloat(v);
                      syncFromOfferPrice(offerPrice);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="0.00"
                  />
                </div>

                {/* Porcentaje */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Porcentaje Descuento (%)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={formData.offer_percentage ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      const pct = v === '' ? null : parseFloat(v);
                      syncFromPercentage(pct);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="0"
                  />
                </div>
              </>
            )}

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Descripción detallada del producto..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Compatibilidad (modelos, separados por comas)
              </label>
              <input
                type="text"
                value={formData.compatibility}
                onChange={(e) => setFormData({ ...formData, compatibility: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Ej: Pulsar NS160, Pulsar NS200, GN125"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URLs de Imágenes (separadas por comas)
              </label>
              <textarea
                value={formData.images}
                onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="https://example.com/imagen1.jpg, https://example.com/imagen2.jpg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Palabras Clave (separadas por comas)
              </label>
              <input
                type="text"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Ej: aceite, motor, lubricante, 4 tiempos"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save size={20} />
                  <span>Guardar Producto</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
