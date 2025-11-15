import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { incrementProductView } from '../utils/analytics';
import { ChevronLeft, ChevronRight, Heart, Share2, ShoppingCart, Phone, MessageCircle, Package, Shield, Truck } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  offer_price: number | null;
  is_on_offer: boolean;
  offer_percentage: number | null;
  sku: string;
  compatibility: string[];
  images: string[];
  keywords: string[];
  status: string;
  view_count: number;
  brand: { name: string } | null;
  category: { name: string } | null;
}

export function ProductDetailPage({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [slug]);

  const loadProduct = async () => {
    setLoading(true);

    const { data } = await supabase
      .from('products')
      .select('*, brand:brands(name), category:categories(name)')
      .eq('slug', slug)
      .eq('status', 'Publicado')
      .maybeSingle();

    if (data) {
      setProduct(data);
      incrementProductView(data.id);
    }

    setLoading(false);
  };

  const handleWhatsApp = () => {
    const message = `Hola! Me interesa este producto:\n\n${product?.name}\nSKU: ${product?.sku}\nPrecio: Q${currentPrice.toFixed(2)}`;
    window.open(`https://wa.me/50244640892?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: `${product?.name} - Q${currentPrice.toFixed(2)}`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Enlace copiado al portapapeles');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Producto no encontrado</h2>
          <p className="text-gray-600 mb-6">El producto que buscas no existe o ha sido eliminado</p>
          <a href="/" className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
            Volver al inicio
          </a>
        </div>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://via.placeholder.com/600x600?text=Sin+Imagen'];

  const currentPrice = product.is_on_offer && product.offer_price ? product.offer_price : product.price;
  const hasDiscount = product.is_on_offer && product.offer_price;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
    setImageError(false);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    setImageError(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-gray-600">
          <a href="/" className="hover:text-red-600">Inicio</a>
          <span className="mx-2">&gt;</span>
          <a href="/catalogo" className="hover:text-red-600">Catálogo</a>
          {product.category && (
            <>
              <span className="mx-2">&gt;</span>
              <a href={`/catalogo?categoria=${product.category.name.toLowerCase()}`} className="hover:text-red-600">
                {product.category.name}
              </a>
            </>
          )}
          <span className="mx-2">&gt;</span>
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Left Column - Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden relative group">
              <div className="aspect-square flex items-center justify-center p-8 bg-gray-50">
                {!imageError ? (
                  <img
                    src={images[currentImageIndex]}
                    alt={`${product.name} - Imagen ${currentImageIndex + 1}`}
                    className="w-full h-full object-contain"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="text-gray-400 text-8xl">📦</div>
                )}
              </div>

              {/* Navigation Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}

              {/* Image Counter */}
              {images.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {images.length}
                </div>
              )}

              {/* Offer Badge */}
              {product.is_on_offer && (
                <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-full font-bold shadow-lg">
                  {product.offer_percentage ? `${product.offer_percentage}% OFF` : 'OFERTA'}
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentImageIndex(index);
                      setImageError(false);
                    }}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      currentImageIndex === index
                        ? 'border-red-600 ring-2 ring-red-200'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Vista ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x80?text=?';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Product Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8">
              {/* Brand */}
              {product.brand && (
                <div className="text-sm text-gray-600 mb-2 font-medium">
                  {product.brand.name}
                </div>
              )}

              {/* Title */}
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              {/* SKU */}
              <div className="text-sm text-gray-500 mb-6">
                SKU: <span className="font-mono font-semibold">{product.sku}</span>
              </div>

              {/* Availability */}
              <div className="flex items-center space-x-2 mb-6 text-green-600">
                <Package size={20} />
                <span className="font-semibold">¡Disponible para comprar online!</span>
              </div>

              {/* Price */}
              <div className="mb-8 pb-6 border-b border-gray-200">
                <div className="flex items-baseline space-x-3 mb-2">
                  <span className="text-4xl font-bold text-gray-900">
                    Q{currentPrice.toFixed(2)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xl text-gray-400 line-through">
                      Q{product.price.toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>Cuotas desde</span>
                  <span className="font-semibold">Q{(currentPrice / 6).toFixed(2)}</span>
                  <span>al mes</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 mb-8">
                <button
                  onClick={handleWhatsApp}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:from-green-700 hover:to-green-800 transition-all duration-300"
                >
                  <MessageCircle size={24} />
                  <span>Comprar por WhatsApp</span>
                </button>

                <button
                  onClick={() => window.open('tel:77608350')}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-white border-2 border-gray-300 text-gray-900 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  <Phone size={24} />
                  <span>Llamar ahora</span>
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={handleShare}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    <Share2 size={20} />
                    <span>Compartir</span>
                  </button>
                  <button className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
                    <Heart size={20} />
                    <span>Guardar</span>
                  </button>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-3 text-gray-700">
                  <Truck className="flex-shrink-0 text-blue-600 mt-0.5" size={20} />
                  <div>
                    <span className="font-semibold">Envío a domicilio:</span> Entrega entre sábado 15 de nov. y lunes 17 de nov.
                  </div>
                </div>
                <div className="flex items-start space-x-3 text-gray-700">
                  <Package className="flex-shrink-0 text-purple-600 mt-0.5" size={20} />
                  <div>
                    <span className="font-semibold">Recoge en tienda:</span> Taxisco, Santa Rosa - Disponible hoy
                  </div>
                </div>
                <div className="flex items-start space-x-3 text-gray-700">
                  <Shield className="flex-shrink-0 text-green-600 mt-0.5" size={20} />
                  <div>
                    <span className="font-semibold">Garantía:</span> Solo por defectos de fábrica. Máximo de 24 hrs tras entrega.
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-3">💳 Formas de pago</h3>
              <p className="text-sm text-gray-700">
                Efectivo contra entrega, Tarjeta de crédito o débito, VisaCuotas, Transferencia bancaria
              </p>
            </div>
          </div>
        </div>

        {/* Description & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            {product.description && (
              <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Descripción del Producto</h2>
                <div className="prose max-w-none text-gray-700 whitespace-pre-line">
                  {product.description}
                </div>
              </div>
            )}

            {/* Compatibility */}
            {product.compatibility && product.compatibility.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Compatibilidad</h2>
                <div className="flex flex-wrap gap-2">
                  {product.compatibility.map((model, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium border border-blue-200"
                    >
                      {model}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications */}
            <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Especificaciones</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="border-b border-gray-200 pb-3">
                  <div className="text-gray-600 mb-1">Marca</div>
                  <div className="font-semibold text-gray-900">{product.brand?.name || 'Genérico'}</div>
                </div>
                <div className="border-b border-gray-200 pb-3">
                  <div className="text-gray-600 mb-1">Categoría</div>
                  <div className="font-semibold text-gray-900">{product.category?.name || 'General'}</div>
                </div>
                <div className="border-b border-gray-200 pb-3">
                  <div className="text-gray-600 mb-1">SKU</div>
                  <div className="font-semibold text-gray-900 font-mono">{product.sku}</div>
                </div>
                <div className="border-b border-gray-200 pb-3">
                  <div className="text-gray-600 mb-1">Vistas</div>
                  <div className="font-semibold text-gray-900">{product.view_count}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-xl font-bold mb-4">¿Necesitas ayuda?</h3>
              <p className="text-red-100 mb-6 text-sm">
                Contáctanos directamente para resolver tus dudas sobre este producto
              </p>
              <div className="space-y-3">

                <a
  href="tel:+50277608350"
  className="flex items-center space-x-3 px-4 py-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors backdrop-blur-sm"
>
  <MessageCircle size={20} />
  <div className="text-left">
    <div className="text-xs opacity-90">Llamar</div>
    <div className="font-semibold">7760-8350</div>
  </div>
</a>
                <a
                  href="https://wa.me/50244640892"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 px-4 py-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors backdrop-blur-sm"
                >
                  <MessageCircle size={20} />
                  <div className="text-left">
                    <div className="text-xs opacity-90">WhatsApp</div>
                    <div className="font-semibold">4464-0892</div>
                  </div>
                </a>
                <a
                  href="mailto:trxmotors.admon@gmail.com"
                  className="flex items-center space-x-3 px-4 py-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors backdrop-blur-sm"
                >
                  <span className="text-xl">✉️</span>
                  <div className="text-left">
                    <div className="text-xs opacity-90">Email</div>
                    <div className="font-semibold text-sm">trxmotors.admon@gmail.com</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Why Buy Here */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4">¿Por qué comprar en TRX Motors?</h3>
              <ul className="space-y-3 text-sm text-gray-700">
                <li className="flex items-start space-x-2">
                  <span className="text-green-600 mt-0.5">✓</span>
                  <span>Productos originales y de calidad garantizada</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-600 mt-0.5">✓</span>
                  <span>Atención personalizada y asesoría técnica</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-600 mt-0.5">✓</span>
                  <span>Envío a domicilio disponible</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-600 mt-0.5">✓</span>
                  <span>Múltiples formas de pago</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-600 mt-0.5">✓</span>
                  <span>Experiencia de más de 5 años en el mercado</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
