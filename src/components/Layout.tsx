import { Link } from './Router';
import { Phone, Mail, Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gray-900 text-white sticky top-0 z-40 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="text-2xl font-bold text-red-500">TRX</div>
              <div className="text-xl font-light">Motors</div>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="hover:text-red-500 transition-colors">
                Inicio
              </Link>
              <Link href="/catalogo" className="hover:text-red-500 transition-colors">
                Catálogo
              </Link>
              <Link href="/ofertas" className="hover:text-red-500 transition-colors">
                Ofertas
              </Link>
              <Link href="/contacto" className="hover:text-red-500 transition-colors">
                Contacto
              </Link>
              <Link href="/login" className="text-gray-400 hover:text-white transition-colors text-sm">
                Admin
              </Link>
            </nav>

            <div className="hidden md:flex items-center space-x-4">
              <a href="tel:77608350" className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                <Phone size={16} />
                <span className="text-sm">7760-8350</span>
              </a>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {mobileMenuOpen && (
            <nav className="md:hidden py-4 border-t border-gray-800">
              <div className="flex flex-col space-y-3">
                <Link href="/" className="hover:text-red-500 transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                  Inicio
                </Link>
                <Link href="/catalogo" className="hover:text-red-500 transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                  Catálogo
                </Link>
                <Link href="/ofertas" className="hover:text-red-500 transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                  Ofertas
                </Link>
                <Link href="/contacto" className="hover:text-red-500 transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                  Contacto
                </Link>
                <Link href="/login" className="text-gray-400 hover:text-white transition-colors py-2" onClick={() => setMobileMenuOpen(false)}>
                  Admin
                </Link>
              </div>
            </nav>
          )}
        </div>
      </header>

      <main>{children}</main>

      <footer className="bg-gray-900 text-white mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 text-red-500">TRX Motors</h3>
              <p className="text-gray-400 text-sm">
                Repuestos y accesorios para motocicletas en Taxisco, Santa Rosa, Guatemala
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contacto</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center space-x-2">
                  <Phone size={16} />
                  <span>7760-8350 / 4464-0892</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail size={16} />
                  <span>trxmotors.admon@gmail.com</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Enlaces</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <Link href="/catalogo" className="block hover:text-white transition-colors">
                  Catálogo
                </Link>
                <Link href="/ofertas" className="block hover:text-white transition-colors">
                  Ofertas
                </Link>
                <Link href="/contacto" className="block hover:text-white transition-colors">
                  Contacto
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">

          </div>
        </div>
      </footer>
    </div>
  );
}
