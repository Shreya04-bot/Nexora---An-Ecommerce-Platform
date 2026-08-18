import { Link } from 'react-router-dom';

export default function Footer() {
  const cols = [
    { title: 'Shop', links: [['All Products', '/products'], ['Deals & Offers', '/deals'], ['New Arrivals', '/products?sort=newest'], ['Top Rated', '/products?sort=rating']] },
    { title: 'Sell', links: [['Become a Seller', '/register?role=seller'], ['Seller Dashboard', '/seller'], ['Seller Guidelines', '#'], ['Fees & Pricing', '#']] },
    { title: 'Support', links: [['Help Center', '#'], ['Track Order', '/orders'], ['Returns', '#'], ['Contact Us', '#']] },
  ];
  return (
    <footer style={s.footer}>
      <div style={s.topBar} />
      <div style={s.inner}>
        <div style={s.brand}>
          <div style={s.logoRow}>
            <div style={s.logoIcon}>N</div>
            <span style={s.logoText}>NEXORA</span>
          </div>
          <p style={s.tagline}>The marketplace built for the next generation of shoppers and sellers.</p>
          <div style={s.socials}>
            {['𝕏', '📘', '📸', '▶️'].map((icon, i) => (
              <a key={i} href="#" style={s.social}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-glow)'; e.currentTarget.style.color = 'var(--accent)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >{icon}</a>
            ))}
          </div>
        </div>
        {cols.map(col => (
          <div key={col.title}>
            <h4 style={s.colTitle}>{col.title}</h4>
            {col.links.map(([label, href]) => (
              <Link key={label} to={href} style={s.footLink}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; }}
              >{label}</Link>
            ))}
          </div>
        ))}
      </div>

      <div style={s.trustBar}>
        {[['🚚', 'Fast Delivery'], ['🔒', 'Secure Payments'], ['↩', 'Easy Returns'], ['⭐', 'Verified Sellers'], ['🛡', 'Buyer Protection']].map(([icon, label]) => (
          <div key={label} style={s.trustItem}>
            <span style={s.trustIcon}>{icon}</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600 }}>{label}</span>
          </div>
        ))}
      </div>

      <div style={s.bottom}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>© 2026 Nexora. All rights reserved.</p>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {['Privacy', 'Terms', 'Cookies'].map(l => <a key={l} href="#" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{l}</a>)}
        </div>
      </div>
    </footer>
  );
}

const s = {
  footer: { background: 'var(--bg-deep)', borderTop: '1px solid var(--border-subtle)', marginTop: '4rem', position: 'relative' },
  topBar: { height: 3, background: 'var(--gradient-primary)' },
  inner: { maxWidth: '1400px', margin: '0 auto', padding: '3.5rem 2rem 2.5rem', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '3rem' },
  brand: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '0.6rem' },
  logoIcon: { width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: '1rem' },
  logoText: { fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '0.1em', color: 'var(--text-primary)' },
  tagline: { color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, maxWidth: '280px' },
  socials: { display: 'flex', gap: '0.5rem' },
  social: { width: 34, height: 34, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', transition: 'all 0.2s var(--ease)' },
  colTitle: { fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem', letterSpacing: '0.05em' },
  footLink: { display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.6rem', transition: 'color 0.2s' },
  trustBar: { borderTop: '1px solid var(--border-subtle)', maxWidth: '1400px', margin: '0 auto', padding: '1.6rem 2rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem 2.2rem', justifyContent: 'center' },
  trustItem: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  trustIcon: { fontSize: '1.1rem' },
  bottom: { borderTop: '1px solid var(--border-subtle)', padding: '1.2rem 2rem', maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem' },
};
