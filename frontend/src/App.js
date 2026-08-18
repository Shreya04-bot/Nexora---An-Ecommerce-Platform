import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/globals.css';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { PrivateRoute, AdminRoute, SellerRoute } from './components/ui/ProtectedRoutes';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Deals from './pages/Deals';
import { Login, Register } from './pages/auth/Auth';
import { Orders, OrderDetail } from './pages/customer/Orders';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import { Profile, Wishlist } from './pages/customer/Profile';
import SellerDashboard from './pages/seller/SellerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', paddingTop: 80 }}>
      <p style={{ fontSize: '5rem' }}>🔍</p>
      <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '2.5rem' }}>404</h1>
      <p style={{ color: 'var(--text-muted)' }}>Page not found.</p>
      <a href="/" style={{ color: 'var(--accent)', fontWeight: 700 }}>Go Home →</a>
    </div>
  );
}

function AppShell() {
  const { theme } = useTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public */}
          <Route path="/"            element={<Home />} />
          <Route path="/products"    element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/deals"       element={<Deals />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />

          {/* Customer */}
          <Route path="/cart"       element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/checkout"   element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/orders"     element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
          <Route path="/profile"    element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/wishlist"   element={<PrivateRoute><Wishlist /></PrivateRoute>} />

          {/* Seller */}
          <Route path="/seller"     element={<SellerRoute><SellerDashboard /></SellerRoute>} />

          {/* Admin */}
          <Route path="/admin"      element={<AdminRoute><AdminDashboard /></AdminRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer
        position="bottom-right"
        theme={theme}
        toastStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-mid)', color: 'var(--text-primary)' }}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
