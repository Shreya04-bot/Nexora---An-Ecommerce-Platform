import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button, Input } from '../../components/ui/index';
import { toast } from 'react-toastify';

function BrandPanel({ headline, sub }) {
  return (
    <div style={s.brandPanel}>
      <div style={s.brandBlobA} />
      <div style={s.brandBlobB} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Link to="/" style={s.brandLogoRow}>
          <div style={s.brandLogoIcon}>N</div>
          <span style={s.brandLogoText}>NEXORA</span>
        </Link>
        <h1 style={s.brandHeadline}>{headline}</h1>
        <p style={s.brandSub}>{sub}</p>
        <div style={s.brandStats}>
          {[['1M+', 'Products'], ['50K+', 'Sellers'], ['4.8★', 'Rating']].map(([v, l]) => (
            <div key={l}>
              <p style={s.brandStatVal}>{v}</p>
              <p style={s.brandStatLabel}>{l}</p>
            </div>
          ))}
        </div>
      </div>
      <div style={s.brandFloatCard}>🛍️ <span>Just added to your feed</span></div>
    </div>
  );
}

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      const redirect = params.get('redirect') || (user.role === 'admin' ? '/admin' : user.role === 'seller' ? '/seller' : '/');
      nav(redirect);
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={s.page} className="auth-page">
      <BrandPanel headline={<>Shop smarter.<br />Live better.</>} sub="Sign in to pick up where you left off — your cart, wishlist and orders are waiting." />
      <div style={s.formPanel}>
        <div style={s.formCard}>
          <div style={s.mobileLogoRow} className="mobile-only"><div style={s.brandLogoIcon}>N</div><span style={s.brandLogoText}>NEXORA</span></div>
          <h2 style={s.title}>Welcome back</h2>
          <p style={s.sub}>Sign in to your account to continue</p>
          <form onSubmit={handleSubmit} style={s.form}>
            <Input label="Email address" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            <Input label="Password" type="password" placeholder="Your password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            <Link to="/forgot-password" style={s.forgotLink}>Forgot password?</Link>
            <Button type="submit" fullWidth loading={loading} size="lg">Sign In</Button>
          </form>
          <p style={s.switchText}>Don't have an account? <Link to="/register" style={s.switchLink}>Create one</Link></p>
        </div>
      </div>
    </div>
  );
}

const ROLES = [
  { id: 'customer', icon: '🛍️', title: 'Customer', desc: 'Shop from thousands of products and sellers' },
  { id: 'seller', icon: '🏪', title: 'Seller', desc: 'Create your store and sell to millions of customers' },
];

export function Register() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', storeName: '', storeDescription: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();

  const defaultRole = params.get('role');
  useState(() => { if (defaultRole === 'seller') setRole('seller'); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const user = await register({ name: form.name, email: form.email, password: form.password, role, storeName: form.storeName, storeDescription: form.storeDescription });
      toast.success(`Account created! Welcome, ${user.name} 🎉`);
      nav(role === 'seller' ? '/seller' : '/');
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={s.page} className="auth-page">
      <BrandPanel headline={<>Join the<br />marketplace.</>} sub="Create an account to start shopping, tracking orders, or selling to millions of customers." />
      <div style={s.formPanel}>
        <div style={{ ...s.formCard, maxWidth: 520 }}>
          <div style={s.mobileLogoRow} className="mobile-only"><div style={s.brandLogoIcon}>N</div><span style={s.brandLogoText}>NEXORA</span></div>
          <h2 style={s.title}>Create your account</h2>

          {/* Step indicator */}
          <div style={s.steps}>
            {['Choose Role', 'Your Details'].map((label, i) => (
              <div key={i} style={s.stepItem}>
                <div style={{ ...s.stepDot, background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'var(--gradient-primary)' : 'var(--bg-elevated)', color: step >= i + 1 ? '#fff' : 'var(--text-muted)', border: step === i + 1 ? '2px solid var(--accent)' : '2px solid var(--border-mid)' }}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: '0.78rem', color: step === i + 1 ? 'var(--text-primary)' : 'var(--text-muted)' }}>{label}</span>
              </div>
            ))}
            <div style={s.stepLine} />
          </div>

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>How do you want to use Nexora?</p>
              {ROLES.map(r => (
                <button key={r.id} type="button" onClick={() => setRole(r.id)} style={{ ...s.roleCard, border: `2px solid ${role === r.id ? 'var(--accent)' : 'var(--border-subtle)'}`, background: role === r.id ? 'var(--accent-subtle)' : 'var(--bg-elevated)' }}>
                  <span style={{ fontSize: '2rem' }}>{r.icon}</span>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 700, margin: 0 }}>{r.title}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>{r.desc}</p>
                  </div>
                  {role === r.id && <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: '1.2rem' }}>✓</span>}
                </button>
              ))}
              <Button fullWidth size="lg" onClick={() => setStep(2)} style={{ marginTop: '0.5rem' }}>Continue as {role === 'seller' ? 'Seller' : 'Customer'} →</Button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit} style={s.form}>
              <Input label="Full Name" placeholder="Your full name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              <Input label="Password" type="password" placeholder="Min 6 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              <Input label="Confirm Password" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required />
              {role === 'seller' && (
                <>
                  <div style={s.divider}><span>Store Details</span></div>
                  <Input label="Store Name *" placeholder="e.g. TechGadgets Store" value={form.storeName} onChange={e => setForm({...form, storeName: e.target.value})} required />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Store Description</label>
                    <textarea placeholder="Tell customers about your store..." value={form.storeDescription} onChange={e => setForm({...form, storeDescription: e.target.value})} style={{ minHeight: 80, resize: 'vertical' }} />
                  </div>
                  <div style={s.sellerNotice}>⚠️ Seller accounts require admin approval before listing products.</div>
                </>
              )}
              <div style={{ display: 'flex', gap: '0.8rem' }}>
                <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
                <Button type="submit" fullWidth loading={loading} size="lg">Create Account</Button>
              </div>
            </form>
          )}

          <p style={s.switchText}>Already have an account? <Link to="/login" style={s.switchLink}>Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' },

  /* Left brand panel */
  brandPanel: { position: 'relative', overflow: 'hidden', background: 'var(--gradient-primary)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '4rem', minHeight: '100vh' },
  brandBlobA: { position: 'absolute', width: 380, height: 380, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', top: '-10%', right: '-10%' },
  brandBlobB: { position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', bottom: '-8%', left: '-8%' },
  brandLogoRow: { display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '3rem' },
  brandLogoIcon: { width: 34, height: 34, background: 'rgba(255,255,255,0.18)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', fontSize: '1rem', border: '1px solid rgba(255,255,255,0.3)' },
  brandLogoText: { fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '0.1em', color: '#fff' },
  brandHeadline: { fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 800, color: '#fff', lineHeight: 1.1, marginBottom: '1.2rem', maxWidth: 460 },
  brandSub: { color: 'rgba(255,255,255,0.82)', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: 420, marginBottom: '2.5rem' },
  brandStats: { display: 'flex', gap: '2.2rem' },
  brandStatVal: { fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: '#fff', margin: 0 },
  brandStatLabel: { color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem', margin: 0 },
  brandFloatCard: { position: 'absolute', bottom: '8%', right: '8%', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.25)', backdropFilter: 'blur(10px)', borderRadius: 12, padding: '0.7rem 1.1rem', color: '#fff', fontSize: '0.85rem', display: 'flex', gap: '0.5rem', alignItems: 'center', animation: 'floatSlow 5s ease-in-out infinite' },

  /* Right form panel */
  formPanel: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1.5rem', background: 'var(--bg-void)' },
  formCard: { width: '100%', maxWidth: 440, animation: 'fadeUp 0.4s var(--ease)' },
  mobileLogoRow: { display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' },
  title: { fontFamily: 'var(--font-display)', fontSize: '1.7rem', color: 'var(--text-primary)', marginBottom: '0.4rem' },
  sub: { color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '2rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  forgotLink: { color: 'var(--accent)', fontSize: '0.82rem', textAlign: 'right', marginTop: '-0.5rem' },
  switchText: { color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.88rem', marginTop: '1.5rem' },
  switchLink: { color: 'var(--accent)', fontWeight: 600 },
  steps: { display: 'flex', gap: '1.5rem', marginBottom: '1.8rem', alignItems: 'center', position: 'relative' },
  stepItem: { display: 'flex', alignItems: 'center', gap: '0.5rem', zIndex: 1 },
  stepDot: { width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 700, flexShrink: 0, transition: 'all 0.3s' },
  stepLine: { position: 'absolute', top: 14, left: 14, right: 14, height: 2, background: 'var(--border-subtle)', zIndex: 0 },
  roleCard: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.2rem', borderRadius: 'var(--radius-lg)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'left' },
  divider: { display: 'flex', alignItems: 'center', gap: '0.8rem', color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.5rem 0' },
  sellerNotice: { background: 'rgba(217,119,6,0.08)', border: '1px solid rgba(217,119,6,0.25)', borderRadius: 'var(--radius-md)', padding: '0.7rem 1rem', color: 'var(--warning)', fontSize: '0.82rem' },
};
