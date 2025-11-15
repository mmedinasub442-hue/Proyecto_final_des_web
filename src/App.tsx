import { Router, useRouter } from './components/Router';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ContactPage } from './pages/ContactPage';
import { OffersPage } from './pages/OffersPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ProductsPage } from './pages/admin/ProductsPage';

function AppRoutes() {
  const { currentPath } = useRouter();
  const path = (currentPath || '/').split('?')[0];

  // Admin routes (protected)
  if (path === '/admin') {
    return (
      <ProtectedRoute>
        <AdminLayout>
          <DashboardPage />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (path === '/admin/productos') {
    return (
      <ProtectedRoute>
        <AdminLayout>
          <ProductsPage />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (path === '/admin/analiticas') {
    return (
      <ProtectedRoute>
        <AdminLayout>
          <DashboardPage />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  // Login page (no layout)
  if (path === '/login') {
    return <LoginPage />;
  }

  // Public routes
  if (path === '/catalogo') {
    return (
      <Layout>
        <CatalogPage />
      </Layout>
    );
  }

  // Product detail page - matches /producto/slug
  if (path.startsWith('/producto/')) {
    const slug = currentPath.replace('/producto/', '');
    return (
      <Layout>
        <ProductDetailPage slug={slug} />
      </Layout>
    );
  }

  
  if (path === '/ofertas') {
    return (
      <Layout>
        <OffersPage />
      </Layout>
    );
  }

  if (path === '/contacto') {
    return (
      <Layout>
        <ContactPage />
      </Layout>
    );
  }
// Home page
  return (
    <Layout>
      <HomePage />
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
