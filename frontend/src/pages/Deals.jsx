import { useState, useEffect } from 'react';
import api from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import { Spinner } from '../components/ui/index';

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products/deals').then(r => setDeals(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      {/* Hero banner */}
      <div style={s.hero}>
        <div style={s.heroBg} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <p style={{ color: '#fde68a', fontWeight: 800, letterSpacing: '0.15em', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.8rem' }}>⚡ LIMITED TIME</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#fff', margin: '0 0 0.8rem', lineHeight: 1.1 }}>Flash Deals</h1>
          <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '1.05rem' }}>Hand-picked deals with real discounts. Timers shown on each product.</p>
        </div>
      </div>

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '3rem 2rem' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Spinner size={48} /></div>
        ) : deals.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '4rem' }}>⚡</p>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>No active deals right now</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Check back soon! Sellers add new deals daily.</p>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>{deals.length} active deals</p>
            <div className="product-grid">
              {deals.map((p, i) => <div key={p._id} style={{ animationDelay: `${i * 0.05}s` }} className="fade-up"><ProductCard product={p} /></div>)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const s = {
  hero: { padding: '5rem 2rem', background: 'linear-gradient(120deg, var(--accent-deep) 0%, var(--violet-deep) 55%, #db2777 100%)', position: 'relative', overflow: 'hidden' },
  heroBg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 100% at 50% 100%, rgba(255,255,255,0.1) 0%, transparent 70%)' },
};
