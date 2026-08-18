import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import { SectionHeader, Button, Spinner } from '../components/ui/index';

function HeroSection() {
  const nav = useNavigate();
  const [search, setSearch] = useState('');
  return (
    <section style={s.hero} className="nexora-home-hero">
      <div style={s.heroBg} />
      <div style={s.heroContent} className="nexora-home-hero-content">
        <div style={s.heroLabel}>✦ NEW ARRIVALS EVERY DAY</div>
        <h1 style={s.heroTitle} className="nexora-home-hero-title">
          Shop Smarter.<br />
          <span style={{ color: 'var(--accent)' }}>Live Better.</span>
        </h1>
        <p style={s.heroSubtitle}>Millions of products. Thousands of sellers. One marketplace built for you.</p>
        <form onSubmit={e => { e.preventDefault(); if (search) nav(`/products?search=${search}`); }} style={s.heroSearch} className="nexora-home-hero-search">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="What are you looking for today?" style={s.heroInput} />
          <button type="submit" style={s.heroSearchBtn}>Search →</button>
        </form>
        <div style={s.heroStats} className="nexora-home-hero-stats">
          {[['1M+', 'Products'], ['50K+', 'Sellers'], ['4.8★', 'Rating'], ['Free', 'Returns']].map(([v, l]) => (
            <div key={l} style={s.stat}><span style={s.statVal}>{v}</span><span style={s.statLabel}>{l}</span></div>
          ))}
        </div>
      </div>
      <div style={s.heroVisual} className="nexora-home-hero-visual">
        <div style={s.heroBlob} />
        <div style={s.heroCardStack}>
          <div style={s.heroImgCard1} />
          <div style={s.heroImgCard2}>🛍️</div>
        </div>
        <div style={{ ...s.floatBadge, ...s.floatDiscount }} className="float-anim">🏷️ 20% OFF</div>
        <div style={{ ...s.floatBadge, ...s.floatRating }} className="float-anim">⭐ 4.9 · 2.3k reviews</div>
        <div style={{ ...s.floatBadge, ...s.floatShip }} className="float-anim">🚚 Free delivery</div>
        <div style={{ ...s.floatBadge, ...s.floatTrend }} className="float-anim">🔥 Trending</div>
        <div style={{ ...s.floatBadge, ...s.floatNew }} className="float-anim">✨ Just added</div>
      </div>
    </section>
  );
}

const CAT_GRADIENTS = [
  'linear-gradient(135deg, rgba(59,130,246,0.16), rgba(59,130,246,0.02))',
  'linear-gradient(135deg, rgba(139,92,246,0.16), rgba(139,92,246,0.02))',
  'linear-gradient(135deg, rgba(34,211,238,0.16), rgba(34,211,238,0.02))',
  'linear-gradient(135deg, rgba(251,146,60,0.16), rgba(251,146,60,0.02))',
  'linear-gradient(135deg, rgba(16,185,129,0.16), rgba(16,185,129,0.02))',
];

function CategoryGrid({ categories }) {
  const icons = { Electronics:'⚡', Fashion:'👗', Beauty:'💄', 'Home & Garden':'🏡', Sports:'🏃', Books:'📚', Toys:'🧸', Food:'🍕', Auto:'🚗', Health:'💊' };
  const [hoveredIdx, setHoveredIdx] = useState(null);
  return (
    <div style={s.catGrid}>
      {categories.slice(0, 10).map((cat, i) => (
        <Link
          key={cat._id}
          to={`/products?category=${cat._id}`}
          style={{ ...s.catCard, background: hoveredIdx === i ? CAT_GRADIENTS[i % CAT_GRADIENTS.length] : 'var(--bg-card)', transform: hoveredIdx === i ? 'translateY(-4px)' : 'none', boxShadow: hoveredIdx === i ? 'var(--shadow-glow)' : 'var(--shadow-sm)', borderColor: hoveredIdx === i ? 'var(--border-bright)' : 'var(--border-subtle)' }}
          onMouseEnter={() => setHoveredIdx(i)}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <span style={s.catIcon}>{icons[cat._id] || '📦'}</span>
          <span style={s.catName}>{cat._id}</span>
          <span style={s.catCount}>{cat.count} items</span>
        </Link>
      ))}
    </div>
  );
}

function TrustSection() {
  const items = [
    ['🚚', 'Fast Delivery', 'Get your orders in 2-3 days'],
    ['🔒', 'Secure Payments', 'Your data is always protected'],
    ['↩', 'Easy Returns', '7-day hassle-free returns'],
    ['⭐', 'Verified Sellers', 'Every seller is vetted'],
    ['🛡', 'Buyer Protection', "100% money-back guarantee"],
  ];
  return (
    <section style={{ padding: '2.4rem 0' }}>
      <div style={s.trustGrid}>
        {items.map(([icon, title, desc], i) => (
          <div key={title} style={{ ...s.trustCard, animationDelay: `${i * 0.06}s` }} className="fade-up">
            <span style={s.trustCardIcon}>{icon}</span>
            <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.92rem', margin: '0.6rem 0 0.2rem' }}>{title}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function DealsSection({ deals }) {
  if (!deals.length) return null;
  return (
    <section style={s.dealsSection}>
      <div style={s.dealsBg} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <SectionHeader title="⚡ Flash Deals" subtitle="Limited time offers — grab them before they're gone" accent="TODAY ONLY" action={<Link to="/deals" style={s.viewAll}>View All →</Link>} />
        <div className="product-grid">
          {deals.slice(0, 4).map((p, i) => <div key={p._id} style={{ animationDelay: `${i * 0.08}s` }} className="fade-up"><ProductCard product={p} /></div>)}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [deals, setDeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/products/featured').catch(() => ({ data: [] })),
      api.get('/products/deals').catch(() => ({ data: [] })),
      api.get('/products/categories').catch(() => ({ data: [] })),
      api.get('/products/trending').catch(() => ({ data: [] })),
    ]).then(([f, d, c, t]) => {
      setFeatured(f.data); setDeals(d.data); setCategories(c.data); setTrending(t.data);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <style>{homeResponsiveStyles}</style>
      <div style={{ paddingTop: '70px' }}>
      <HeroSection />
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 clamp(1rem, 3vw, 1.75rem)' }}>
        {/* Categories */}
        <section style={{ padding: '2.4rem 0' }}>
          <SectionHeader title="Browse Categories" accent="SHOP BY CATEGORY" />
          {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><Spinner /></div> : <CategoryGrid categories={categories} />}
        </section>

        {/* Deals */}
        <DealsSection deals={deals} />

        {/* Featured */}
        {featured.length > 0 && (
          <section style={{ padding: '2.4rem 0' }}>
            <SectionHeader title="Featured Products" accent="HANDPICKED FOR YOU" action={<Link to="/products?sort=newest" style={s.viewAll}>View All →</Link>} />
            <div className="product-grid">
              {featured.map((p, i) => <div key={p._id} style={{ animationDelay: `${i * 0.06}s` }} className="fade-up"><ProductCard product={p} /></div>)}
            </div>
          </section>
        )}

        {/* Trending */}
        {trending.length > 0 && (
          <section style={{ padding: '2.4rem 0' }}>
            <SectionHeader title="Trending Now" accent="🔥 POPULAR" action={<Link to="/products?sort=popular" style={s.viewAll}>See All →</Link>} />
            <div className="product-grid">
              {trending.slice(0, 8).map((p, i) => <div key={p._id} style={{ animationDelay: `${i * 0.05}s` }} className="fade-up"><ProductCard product={p} /></div>)}
            </div>
          </section>
        )}

        {/* Trust / Value section */}
        <TrustSection />

        {/* Become a Seller CTA */}
        <section style={s.sellerCta}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', color: '#fff', marginBottom: '0.8rem' }}>Start Selling on Nexora</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '420px', lineHeight: 1.6 }}>Join thousands of sellers reaching millions of customers. Set up your store in minutes.</p>
          </div>
          <Link to="/register?role=seller" style={{ background: '#fff', color: 'var(--accent-deep)', padding: '0.9rem 2.2rem', borderRadius: 'var(--radius-lg)', fontWeight: 800, fontSize: '0.95rem', border: '2px solid rgba(255,255,255,0.4)', textDecoration: 'none', flexShrink: 0, boxShadow: '0 10px 30px rgba(0,0,0,0.18)' }}>Open Your Store →</Link>
        </section>
      </div>
      </div>
    </>
  );
}


const homeResponsiveStyles = `
  @media (max-width: 900px) {
    .nexora-home-hero {
      flex-direction: column;
      min-height: auto !important;
      text-align: center;
      padding-top: 3rem !important;
    }
    .nexora-home-hero-content {
      max-width: 650px !important;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .nexora-home-hero-search {
      margin-left: auto;
      margin-right: auto;
    }
    .nexora-home-hero-stats {
      justify-content: center;
    }
    .nexora-home-hero-visual {
      min-height: 300px !important;
    }
  }

  @media (max-width: 560px) {
    .nexora-home-hero-title {
      font-size: 2.15rem !important;
    }
    .nexora-home-hero-search {
      max-width: 100% !important;
    }
    .nexora-home-hero-visual {
      transform: scale(.9);
      margin-top: -1rem !important;
    }
  }
`;

const s = {
  hero: { minHeight: 'min(650px, 76vh)', display: 'flex', alignItems: 'center', padding: '4.25rem clamp(1rem, 4vw, 2rem) 3rem', maxWidth: '1280px', margin: '0 auto', gap: 'clamp(1.5rem, 4vw, 3.5rem)', position: 'relative', overflow: 'hidden' },
  heroBg: { position: 'absolute', inset: 0, background: 'var(--gradient-hero)', pointerEvents: 'none' },
  heroContent: { flex: '1 1 520px', maxWidth: '540px', zIndex: 1, minWidth: 0 },
  heroLabel: { color: 'var(--accent)', fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '1.2rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--accent-subtle)', border: '1px solid var(--accent-glow)', padding: '0.4rem 0.9rem', borderRadius: 'var(--radius-full)' },
  heroTitle: { fontFamily: 'var(--font-display)', fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)', fontWeight: 800, lineHeight: 1.06, letterSpacing: '-0.035em', marginBottom: '1rem', color: 'var(--text-primary)' },
  heroSubtitle: { color: 'var(--text-secondary)', fontSize: 'clamp(0.9rem, 1.3vw, 1rem)', lineHeight: 1.65, marginBottom: '1.35rem', maxWidth: '480px' },
  heroSearch: { display: 'flex', width: '100%', maxWidth: '480px', background: 'var(--bg-elevated)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.5rem', boxShadow: 'var(--shadow-md)' },
  heroInput: { flex: 1, minWidth: 0, border: 'none', background: 'transparent', padding: '0.9rem 1.2rem', fontSize: '0.9rem', outline: 'none', boxShadow: 'none', color: 'var(--text-primary)' },
  heroSearchBtn: { background: 'var(--gradient-primary)', color: '#fff', border: 'none', padding: '0.9rem 1.35rem', fontWeight: 800, cursor: 'pointer', fontSize: '0.85rem', flexShrink: 0 },
  heroStats: { display: 'flex', flexWrap: 'wrap', gap: '1.4rem 2rem' },
  stat: { display: 'flex', flexDirection: 'column' },
  statVal: { fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)' },
  statLabel: { color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '0.1rem' },
  heroVisual: { flex: '0 1 400px', width: 'min(100%, 400px)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', minHeight: '330px', margin: '0 auto' },
  heroBlob: { position: 'absolute', width: 'min(270px, 68vw)', height: 'min(270px, 68vw)', borderRadius: '42% 58% 60% 40% / 45% 40% 60% 55%', background: 'var(--gradient-primary)', opacity: 0.16, filter: 'blur(10px)', animation: 'floatSlow 8s ease-in-out infinite' },
  heroCardStack: { position: 'relative', width: 215, height: 255 },
  heroImgCard1: { position: 'absolute', top: 0, left: 18, width: 190, height: 225, borderRadius: 'var(--radius-xl)', background: 'linear-gradient(160deg, var(--bg-card), var(--bg-elevated))', border: '1px solid var(--border-mid)', boxShadow: 'var(--shadow-lg)', transform: 'rotate(-6deg)' },
  heroImgCard2: { position: 'absolute', top: 28, left: 0, width: 190, height: 225, borderRadius: 'var(--radius-xl)', background: 'var(--gradient-primary)', boxShadow: 'var(--shadow-glow)', transform: 'rotate(5deg)', opacity: 0.92, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5.5rem' },
  floatBadge: { position: 'absolute', background: 'var(--bg-card)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-full)', padding: '0.45rem 0.8rem', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-primary)', boxShadow: 'var(--shadow-md)', whiteSpace: 'nowrap', backdropFilter: 'blur(6px)' },
  floatDiscount: { top: '8%', left: '2%', color: 'var(--orange)', animationDelay: '0.2s' },
  floatRating: { top: '28%', right: '-2%', animationDelay: '0.6s' },
  floatShip: { bottom: '27%', left: '-2%', color: 'var(--success)', animationDelay: '1s' },
  floatTrend: { bottom: '8%', right: '3%', color: 'var(--violet)', animationDelay: '1.4s' },
  floatNew: { top: '54%', left: '35%', color: 'var(--cyan)', animationDelay: '1.8s' },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '0.75rem' },
  catCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', padding: '1rem 0.65rem', minHeight: '122px', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', textDecoration: 'none', transition: 'all 0.25s var(--ease)', cursor: 'pointer' },
  catIcon: { fontSize: '2rem' },
  catName: { color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.82rem', textAlign: 'center' },
  catCount: { color: 'var(--text-muted)', fontSize: '0.72rem' },
  dealsSection: { padding: '2.25rem clamp(0.75rem, 2vw, 1.5rem)', position: 'relative', margin: '0.5rem 0' },
  dealsBg: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, var(--orange-subtle) 0%, var(--violet-subtle) 100%)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--orange-glow)', opacity: 0.9 },
  viewAll: { color: 'var(--accent)', fontSize: '0.88rem', fontWeight: 700, textDecoration: 'none', border: '1px solid var(--accent-glow)', padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', background: 'var(--accent-subtle)' },
  trustGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.8rem' },
  trustCard: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.15rem 0.9rem', textAlign: 'center', boxShadow: 'var(--shadow-sm)' },
  trustCardIcon: { fontSize: '1.8rem' },
  sellerCta: { background: 'var(--gradient-primary)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-xl)', padding: 'clamp(1.6rem, 4vw, 2.5rem)', margin: '2rem 0 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', position: 'relative', overflow: 'hidden', boxShadow: 'var(--shadow-md)' },
};