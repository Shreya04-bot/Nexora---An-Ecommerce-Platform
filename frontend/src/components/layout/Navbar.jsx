import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import ThemeToggle from '../ui/ThemeToggle';
import api from '../../utils/api';

export default function Navbar() {
  const { user, logout, isAdmin, isSeller } = useAuth();
  const { totalItems } = useCart();
  const nav = useNavigate();
  const loc = useLocation();
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setProfileOpen(false); }, [loc.pathname]);

  useEffect(() => {
    if (!search.trim()) return setSuggestions([]);
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get(`/products?search=${search}&limit=5`);
        setSuggestions(data.products || []);
      } catch { setSuggestions([]); }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) { nav(`/products?search=${search}`); setSuggestions([]); setSearch(''); }
  };

  const handleLogout = () => { logout(); nav('/'); setProfileOpen(false); };

  return (
    <header
      style={{
        ...s.header,
        background: scrolled ? 'var(--bg-nav-solid)' : 'var(--bg-nav)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        borderBottom: scrolled ? '1px solid var(--border-mid)' : '1px solid transparent',
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
      }}
    >
      <div style={s.inner}>
        {/* Logo */}
        <Link to="/" style={s.logo}>
          <div style={s.logoIcon}>N</div>
          <span style={s.logoText}>NEXORA</span>
        </Link>

        {/* Search */}
        <div style={{ ...s.searchWrap }} className="desktop-only" ref={searchRef}>
          <form onSubmit={handleSearch} style={s.searchForm}>
            <span style={s.searchIcon}>⌕</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products, brands, categories..." style={s.searchInput} />
            {search && <button type="button" onClick={() => { setSearch(''); setSuggestions([]); }} style={s.clearBtn}>✕</button>}
          </form>
          {suggestions.length > 0 && (
            <div style={s.suggestions}>
              {suggestions.map(p => (
                <div key={p._id} onClick={() => { nav(`/products/${p._id}`); setSuggestions([]); setSearch(''); }} style={s.suggestion}>
                  <img src={p.images[0]?.url || 'https://via.placeholder.com/40'} alt="" style={s.suggImg} />
                  <div>
                    <p style={{ color: 'var(--text-primary)', fontSize: '0.85rem', margin: 0 }}>{p.name}</p>
                    <p style={{ color: 'var(--accent)', fontSize: '0.78rem', margin: 0 }}>₹{p.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav style={s.nav} className="desktop-only">
          <Link to="/products" style={{ ...s.link, color: loc.pathname === '/products' ? 'var(--accent)' : 'var(--text-secondary)', background: loc.pathname === '/products' ? 'var(--accent-subtle)' : 'transparent' }}>Shop</Link>
          <Link to="/deals" style={{ ...s.link, color: loc.pathname === '/deals' ? 'var(--accent)' : 'var(--text-secondary)', background: loc.pathname === '/deals' ? 'var(--accent-subtle)' : 'transparent' }}>
            Deals <span style={s.hotBadge}>HOT</span>
          </Link>
          {isSeller && !isAdmin && <Link to="/seller" style={{ ...s.link, color: 'var(--violet)' }}>Seller Hub</Link>}
          {isAdmin && <Link to="/admin" style={{ ...s.link, color: 'var(--violet)' }}>Admin</Link>}
        </nav>

        {/* Actions */}
        <div style={s.actions}>
          <div className="desktop-only"><ThemeToggle /></div>
          {user ? (
            <>
              <Link to="/wishlist" style={s.iconBtn} title="Wishlist" className="desktop-only">♡</Link>
              <Link to="/cart" style={{ ...s.iconBtn, position: 'relative' }} title="Cart">
                🛒
                {totalItems > 0 && <span style={s.cartBadge}>{totalItems}</span>}
              </Link>
              <div style={{ position: 'relative' }} className="desktop-only">
                <button onClick={() => setProfileOpen(!profileOpen)} style={s.avatar}>
                  {user.avatar ? <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : user.name.charAt(0).toUpperCase()}
                </button>
                {profileOpen && (
                  <div style={s.dropdown}>
                    <div style={s.dropHeader}>
                      <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0 }}>{user.name}</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>{user.email}</p>
                      <span style={{ ...s.rolePill, background: user.role === 'admin' ? 'var(--violet-subtle)' : user.role === 'seller' ? 'var(--accent-subtle)' : 'rgba(16,185,129,0.1)', color: user.role === 'admin' ? 'var(--violet)' : user.role === 'seller' ? 'var(--accent)' : 'var(--success)' }}>{user.role}</span>
                    </div>
                    {[['👤 Profile', '/profile'], ['📦 Orders', '/orders'], ...(isSeller ? [['🏪 Seller Dashboard', '/seller']] : []), ...(isAdmin ? [['⚙️ Admin Panel', '/admin']] : [])].map(([label, path]) => (
                      <Link key={path} to={path} onClick={() => setProfileOpen(false)} style={s.dropItem}>{label}</Link>
                    ))}
                    <button onClick={handleLogout} style={s.dropLogout}>Sign Out →</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={s.loginBtn} className="desktop-only">Sign In</Link>
              <Link to="/register" style={s.registerBtn} className="desktop-only">Get Started</Link>
            </>
          )}
          <button className="mobile-only" onClick={() => setMobileOpen(o => !o)} style={s.hamburger} aria-label="Menu">
            <span style={{ ...s.hamLine, transform: mobileOpen ? 'translateY(6px) rotate(45deg)' : 'none' }} />
            <span style={{ ...s.hamLine, opacity: mobileOpen ? 0 : 1 }} />
            <span style={{ ...s.hamLine, transform: mobileOpen ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={s.mobileMenu} className="mobile-only fade-up">
          <form onSubmit={handleSearch} style={{ ...s.searchForm, marginBottom: '0.5rem' }}>
            <span style={s.searchIcon}>⌕</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." style={s.searchInput} />
          </form>
          <Link to="/products" style={s.mobileLink}>Shop</Link>
          <Link to="/deals" style={s.mobileLink}>Deals 🔥</Link>
          <Link to="/wishlist" style={s.mobileLink}>Wishlist</Link>
          {isSeller && !isAdmin && <Link to="/seller" style={{ ...s.mobileLink, color: 'var(--violet)' }}>Seller Hub</Link>}
          {isAdmin && <Link to="/admin" style={{ ...s.mobileLink, color: 'var(--violet)' }}>Admin</Link>}
          {user ? (
            <>
              <Link to="/profile" style={s.mobileLink}>Profile</Link>
              <Link to="/orders" style={s.mobileLink}>Orders</Link>
              <button onClick={handleLogout} style={{ ...s.mobileLink, color: 'var(--error)', textAlign: 'left', background: 'transparent', width: '100%' }}>Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login" style={s.mobileLink}>Sign In</Link>
              <Link to="/register" style={{ ...s.mobileLink, color: 'var(--accent)', fontWeight: 700 }}>Get Started</Link>
            </>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border-subtle)', marginTop: '0.4rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Theme</span>
            <ThemeToggle size="sm" />
          </div>
        </div>
      )}
    </header>
  );
}

const s = {
  header: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, transition: 'all 0.3s var(--ease)' },
  inner: { display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '0.8rem 2rem', maxWidth: '1400px', margin: '0 auto' },
  logo: { display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 },
  logoIcon: { width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: '1rem', boxShadow: 'var(--shadow-glow)' },
  logoText: { fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '0.1em', color: 'var(--text-primary)' },
  searchWrap: { flex: 1, maxWidth: '480px', position: 'relative' },
  searchForm: { display: 'flex', alignItems: 'center', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-full)', padding: '0.4rem 1rem', gap: '0.5rem', transition: 'border-color 0.2s' },
  searchIcon: { color: 'var(--text-muted)', fontSize: '1.2rem', flexShrink: 0 },
  searchInput: { border: 'none', background: 'transparent', flex: 1, color: 'var(--text-primary)', fontSize: '0.88rem', padding: 0, outline: 'none', boxShadow: 'none' },
  clearBtn: { background: 'transparent', color: 'var(--text-muted)', border: 'none', cursor: 'pointer', fontSize: '0.8rem', padding: '0 4px' },
  suggestions: { position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, background: 'var(--bg-card)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', zIndex: 200, boxShadow: 'var(--shadow-lg)' },
  suggestion: { display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.7rem 1rem', cursor: 'pointer', transition: 'background 0.15s', borderBottom: '1px solid var(--border-subtle)' },
  suggImg: { width: 40, height: 40, objectFit: 'cover', borderRadius: 8, flexShrink: 0 },
  nav: { display: 'flex', alignItems: 'center', gap: '0.2rem' },
  link: { padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', fontWeight: 500, transition: 'color 0.2s, background 0.2s', display: 'flex', alignItems: 'center', gap: '0.3rem' },
  hotBadge: { background: 'var(--error)', color: '#fff', fontSize: '0.6rem', fontWeight: 800, padding: '1px 5px', borderRadius: 4, letterSpacing: '0.05em' },
  actions: { display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, marginLeft: 'auto' },
  iconBtn: { width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', fontSize: '1rem', color: 'var(--text-secondary)', transition: 'all 0.2s', cursor: 'pointer', textDecoration: 'none' },
  cartBadge: { position: 'absolute', top: -6, right: -6, background: 'var(--gradient-primary)', color: '#fff', borderRadius: '50%', width: 18, height: 18, fontSize: '0.65rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glow)' },
  avatar: { width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', color: '#fff', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--accent-glow)', cursor: 'pointer', overflow: 'hidden' },
  dropdown: { position: 'absolute', right: 0, top: 'calc(100% + 10px)', width: 240, background: 'var(--bg-card)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', animation: 'fadeUp 0.2s var(--ease)' },
  dropHeader: { padding: '1rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  rolePill: { fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: 'var(--radius-full)', width: 'fit-content', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.3rem' },
  dropItem: { display: 'block', padding: '0.7rem 1rem', color: 'var(--text-secondary)', fontSize: '0.88rem', transition: 'all 0.15s', borderBottom: '1px solid var(--border-subtle)' },
  dropLogout: { display: 'block', width: '100%', padding: '0.8rem 1rem', background: 'transparent', color: 'var(--error)', fontSize: '0.88rem', fontWeight: 600, textAlign: 'left', border: 'none', cursor: 'pointer' },
  loginBtn: { padding: '0.45rem 1rem', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500, border: '1px solid var(--border-mid)', background: 'transparent', transition: 'all 0.2s' },
  registerBtn: { padding: '0.45rem 1.1rem', borderRadius: 'var(--radius-md)', background: 'var(--gradient-primary)', color: '#fff', fontSize: '0.88rem', fontWeight: 700, transition: 'all 0.2s', boxShadow: 'var(--shadow-glow)' },
  hamburger: { width: 38, height: 38, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', cursor: 'pointer' },
  hamLine: { width: 18, height: 2, background: 'var(--text-primary)', borderRadius: 2, transition: 'all 0.25s var(--ease)' },
  mobileMenu: { display: 'flex', flexDirection: 'column', gap: '0.3rem', padding: '0.8rem 1.2rem 1.2rem', background: 'var(--bg-nav-solid)', backdropFilter: 'blur(18px)', borderBottom: '1px solid var(--border-mid)' },
  mobileLink: { padding: '0.7rem 0.4rem', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600, borderBottom: '1px solid var(--border-subtle)' },
};
