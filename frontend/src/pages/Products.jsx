import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import { Button, SectionHeader, EmptyState } from '../components/ui/index';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('grid');
  const [params, setParams] = useSearchParams();
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const page = Number(params.get('page')) || 1;
  const category = params.get('category') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || 'newest';
  const deals = params.get('deals') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const freeShipping = params.get('freeShipping') || '';

  const setParam = useCallback((key, val) => {
    const p = new URLSearchParams(params);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page'); setParams(p);
  }, [params, setParams]);

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(r.data)).catch(() => { });
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = { page, limit: 16, sort };
    if (category) q.category = category;
    if (search) q.search = search;
    if (minPrice) q.minPrice = minPrice;
    if (maxPrice) q.maxPrice = maxPrice;
    if (deals) q.deals = true;
    if (freeShipping) q.freeShipping = true;
    api.get('/products', { params: q })
      .then(r => { setProducts(r.data.products); setPages(r.data.pages); setTotal(r.data.total); })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [page, category, search, sort, deals, minPrice, maxPrice, freeShipping]);

  const applyPrice = () => {
    const p = new URLSearchParams(params);
    if (priceRange.min) p.set('minPrice', priceRange.min); else p.delete('minPrice');
    if (priceRange.max) p.set('maxPrice', priceRange.max); else p.delete('maxPrice');
    p.delete('page'); setParams(p);
  };

  const clearFilters = () => { setPriceRange({ min: '', max: '' }); setParams(new URLSearchParams()); };

  const filterContent = (
    <>
      <div style={s.sidebarHeader}>
        <h3 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontSize: '1rem' }}>Filters</h3>
        <button onClick={clearFilters} style={s.clearBtn}>Clear All</button>
      </div>

      {/* Categories */}
      <div style={s.filterSection}>
        <p style={s.filterLabel}>CATEGORY</p>
        <button onClick={() => setParam('category', '')} style={{ ...s.catBtn, background: !category ? 'var(--accent-subtle)' : 'transparent', color: !category ? 'var(--accent)' : 'var(--text-secondary)' }}>All Categories</button>
        {categories.map(c => (
          <button key={c._id} onClick={() => setParam('category', c._id)} style={{ ...s.catBtn, background: category === c._id ? 'var(--accent-subtle)' : 'transparent', color: category === c._id ? 'var(--accent)' : 'var(--text-secondary)' }}>
            {c._id} <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({c.count})</span>
          </button>
        ))}
      </div>

      {/* Price Range */}
      <div style={s.filterSection}>
        <p style={s.filterLabel}>PRICE RANGE (₹)</p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input type="number" placeholder="Min" value={priceRange.min} onChange={e => setPriceRange({ ...priceRange, min: e.target.value })} style={{ ...s.priceInput }} />
          <input type="number" placeholder="Max" value={priceRange.max} onChange={e => setPriceRange({ ...priceRange, max: e.target.value })} style={{ ...s.priceInput }} />
        </div>
        <Button size="sm" fullWidth onClick={applyPrice} style={{ marginTop: '0.5rem' }}>Apply</Button>
      </div>

      {/* Rating */}
      <div style={s.filterSection}>
        <p style={s.filterLabel}>MINIMUM RATING</p>
        {[4, 3, 2].map(r => (
          <button key={r} onClick={() => setParam('rating', params.get('rating') === String(r) ? '' : String(r))} style={{ ...s.catBtn, background: params.get('rating') === String(r) ? 'var(--accent-subtle)' : 'transparent', color: params.get('rating') === String(r) ? 'var(--accent)' : 'var(--text-secondary)' }}>
            {'★'.repeat(r)}{'☆'.repeat(5 - r)} & up
          </button>
        ))}
      </div>

      {/* Quick filters */}
      <div style={s.filterSection}>
        <p style={s.filterLabel}>QUICK FILTERS</p>
        <button onClick={() => setParam('deals', deals ? '' : 'true')} style={{ ...s.catBtn, background: deals ? 'var(--orange-subtle)' : 'transparent', color: deals ? 'var(--orange)' : 'var(--text-secondary)' }}>⚡ Deals Only</button>
        <button onClick={() => setParam('freeShipping', params.get('freeShipping') ? '' : 'true')} style={{ ...s.catBtn, background: params.get('freeShipping') ? 'rgba(16,185,129,0.1)' : 'transparent', color: params.get('freeShipping') ? 'var(--success)' : 'var(--text-secondary)' }}>🚚 Free Shipping</button>
        <button onClick={() => setParam('inStock', params.get('inStock') ? '' : 'true')} style={{ ...s.catBtn, background: params.get('inStock') ? 'var(--accent-subtle)' : 'transparent', color: params.get('inStock') ? 'var(--accent)' : 'var(--text-secondary)' }}>✓ In Stock Only</button>
      </div>
    </>
  );

  return (
    <div style={{ paddingTop: 70, minHeight: '100vh' }}>
      <div style={s.layout}>
        {/* Sidebar — desktop */}
        <aside style={{ ...s.sidebar, display: sidebarOpen ? 'block' : 'none' }} className="desktop-only">
          {filterContent}
        </aside>

        {/* Mobile filter drawer */}
        {mobileFiltersOpen && (
          <div className="mobile-only" style={s.mobileDrawerOverlay} onClick={() => setMobileFiltersOpen(false)}>
            <div style={s.mobileDrawer} onClick={e => e.stopPropagation()}>
              {filterContent}
              <Button fullWidth onClick={() => setMobileFiltersOpen(false)} style={{ marginTop: '1rem' }}>Show Results</Button>
            </div>
          </div>
        )}

        {/* Main */}
        <main style={s.main}>
          {/* Toolbar */}
          <div style={s.toolbar}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button onClick={() => setSidebarOpen(!sidebarOpen)} style={s.iconBtn} className="desktop-only">{sidebarOpen ? '◀' : '▶'} Filters</button>
              <button onClick={() => setMobileFiltersOpen(true)} style={s.iconBtn} className="mobile-only">☰ Filters</button>
              {search && <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Results for "<b style={{ color: 'var(--accent)' }}>{search}</b>"</span>}
              {total > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{total} products</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <select value={sort} onChange={e => setParam('sort', e.target.value)} style={s.sortSelect}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <div style={s.viewToggle}>
                <button onClick={() => setView('grid')} style={{ ...s.viewBtn, background: view === 'grid' ? 'var(--gradient-primary)' : 'transparent', color: view === 'grid' ? '#fff' : 'var(--text-muted)' }}>⊞</button>
                <button onClick={() => setView('list')} style={{ ...s.viewBtn, background: view === 'list' ? 'var(--gradient-primary)' : 'transparent', color: view === 'list' ? '#fff' : 'var(--text-muted)' }}>☰</button>
              </div>
            </div>
          </div>

          {loading ? (
            <div style={view === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.2rem' } : { display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: view === 'grid' ? 300 : 120, borderRadius: 'var(--radius-lg)' }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No products found"
              description="Try adjusting your filters or search terms to find what you're looking for."
              action={<Button variant="secondary" onClick={clearFilters}>Clear Filters</Button>}
            />
          ) : (
            <div style={view === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.2rem' } : { display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {products.map((p, i) => <div key={p._id} style={{ animationDelay: `${i * 0.04}s` }} className="fade-up"><ProductCard product={p} view={view} /></div>)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div style={s.pagination}>
              <button onClick={() => setParam('page', page - 1)} disabled={page === 1} style={s.pgBtn}>← Prev</button>
              {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(pg => (
                <button key={pg} onClick={() => setParam('page', pg)} style={{ ...s.pgBtn, background: page === pg ? 'var(--gradient-primary)' : 'var(--bg-elevated)', color: page === pg ? '#fff' : 'var(--text-secondary)', fontWeight: page === pg ? 700 : 400, border: page === pg ? 'none' : '1px solid var(--border-subtle)' }}>{pg}</button>
              ))}
              <button onClick={() => setParam('page', page + 1)} disabled={page === pages} style={s.pgBtn}>Next →</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const s = {
  layout: { display: 'flex', maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 2rem', gap: '2rem' },
  sidebar: { width: 240, flexShrink: 0, position: 'sticky', top: 90, height: 'fit-content', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', padding: '1.2rem' },
  mobileDrawerOverlay: { position: 'fixed', inset: 0, background: 'rgba(5,7,15,0.55)', zIndex: 1500, display: 'flex' },
  mobileDrawer: { width: '84%', maxWidth: 320, height: '100%', background: 'var(--bg-surface)', padding: '1.2rem', overflowY: 'auto', animation: 'slideInRight 0.25s var(--ease)', boxShadow: 'var(--shadow-lg)' },
  sidebarHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' },
  clearBtn: { background: 'transparent', color: 'var(--error)', border: 'none', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 },
  filterSection: { borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', marginTop: '1rem' },
  filterLabel: { color: 'var(--text-muted)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', marginBottom: '0.6rem' },
  catBtn: { display: 'flex', justifyContent: 'space-between', width: '100%', padding: '0.45rem 0.7rem', borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer', fontSize: '0.84rem', textAlign: 'left', transition: 'all 0.15s', marginBottom: '0.2rem' },
  priceInput: { width: '50%', padding: '0.45rem 0.6rem', fontSize: '0.82rem' },
  main: { flex: 1, minWidth: 0 },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '0.8rem', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '0.8rem 1rem' },
  iconBtn: { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.4rem 0.8rem', fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' },
  sortSelect: { background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)', borderRadius: 'var(--radius-md)', padding: '0.4rem 0.8rem', fontSize: '0.82rem', width: 'auto' },
  viewToggle: { display: 'flex', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-subtle)' },
  viewBtn: { border: 'none', padding: '0.4rem 0.7rem', cursor: 'pointer', fontSize: '0.95rem', transition: 'all 0.15s' },
  pagination: { display: 'flex', gap: '0.4rem', justifyContent: 'center', marginTop: '2.5rem' },
  pgBtn: { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', padding: '0.5rem 0.9rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.15s' },
};
