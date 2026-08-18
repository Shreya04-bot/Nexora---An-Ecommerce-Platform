import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Button, Input, Badge, Spinner } from '../../components/ui/index';
import ProductCard from '../../components/product/ProductCard';
import { toast } from 'react-toastify';

export function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', password: '', address: { street: user?.address?.street || '', city: user?.address?.city || '', state: user?.address?.state || '', zip: user?.address?.zip || '', country: user?.address?.country || '' } });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await api.put('/users/profile', { name: form.name, email: form.email, phone: form.phone, address: form.address, ...(form.password && { password: form.password }) });
      updateUser(data);
      toast.success('Profile updated!');
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem' }}>
        {/* Header */}
        <div style={s.profileHeader}>
          <div style={s.avatarLg}>{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', margin: '0 0 0.3rem', fontSize: '1.8rem' }}>{user?.name}</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>{user?.email}</p>
            <div style={{ marginTop: '0.5rem' }}>
              <Badge color={user?.role === 'admin' ? 'violet' : user?.role === 'seller' ? 'accent' : 'success'}>{user?.role}</Badge>
            </div>
          </div>
        </div>

        <div style={s.tabs}>
          {['profile', 'address'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ ...s.tab, borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', color: tab === t ? 'var(--accent)' : 'var(--text-muted)' }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div style={s.formCard}>
          {tab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={s.formGrid}>
                <Input label="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                <Input label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                <Input label="Phone" type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                <Input label="New Password" type="password" placeholder="Leave blank to keep current" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              </div>
              <Button onClick={handleSave} loading={loading}>Save Changes</Button>
            </div>
          )}
          {tab === 'address' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={s.formGrid}>
                <Input label="Street" value={form.address.street} onChange={e => setForm({...form, address: {...form.address, street: e.target.value}})} style={{ gridColumn: '1/-1' }} />
                <Input label="City" value={form.address.city} onChange={e => setForm({...form, address: {...form.address, city: e.target.value}})} />
                <Input label="State" value={form.address.state} onChange={e => setForm({...form, address: {...form.address, state: e.target.value}})} />
                <Input label="PIN Code" value={form.address.zip} onChange={e => setForm({...form, address: {...form.address, zip: e.target.value}})} />
                <Input label="Country" value={form.address.country} onChange={e => setForm({...form, address: {...form.address, country: e.target.value}})} />
              </div>
              <Button onClick={handleSave} loading={loading}>Save Address</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/wishlist').then(r => setItems(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><Spinner size={40} /></div>;

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', margin: 0 }}>Wishlist</h1>
          <Badge color="accent">{items.length} items</Badge>
        </div>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '4rem' }}>♡</p>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', margin: '1rem 0' }}>Your wishlist is empty</p>
            <Link to="/products"><Button>Explore Products</Button></Link>
          </div>
        ) : (
          <div className="product-grid">
            {items.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  profileHeader: { display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '2rem' },
  avatarLg: { width: 80, height: 80, borderRadius: '50%', background: 'var(--gradient-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, flexShrink: 0 },
  tabs: { display: 'flex', borderBottom: '1px solid var(--border-subtle)', marginBottom: '1.5rem' },
  tab: { background: 'transparent', border: 'none', padding: '0.8rem 1.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s' },
  formCard: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '2rem' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
};
