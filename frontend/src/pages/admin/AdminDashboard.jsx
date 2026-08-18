import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Button, Badge, Spinner, SectionHeader } from '../../components/ui/index';
import { toast } from 'react-toastify';

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 800, margin: 0, color: color || 'var(--text-primary)' }}>{value}</p></div>
        <span style={{ fontSize: '2rem' }}>{icon}</span>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [pendingSellers, setPendingSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async (t = tab) => {
    setLoading(true);
    try {
      if (t === 'dashboard') { const r = await api.get('/admin/dashboard'); setStats(r.data); }
      if (t === 'users') { const r = await api.get('/users'); setUsers(r.data); }
      if (t === 'orders') { const r = await api.get('/orders'); setOrders(r.data); }
      if (t === 'products') { const r = await api.get('/products?limit=50'); setProducts(r.data.products); }
      if (t === 'sellers') { const r = await api.get('/admin/sellers/pending'); setPendingSellers(r.data); }
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [tab]);

  const handleToggleUser = async (id) => {
    try { await api.put(`/users/${id}/toggle`); toast.success('User status updated'); fetchData('users'); }
    catch { toast.error('Error'); }
  };

  const handleApproveSeller = async (id, approve) => {
    try { await api.put(`/admin/sellers/${id}/approve`, { approve }); toast.success(approve ? 'Seller approved!' : 'Seller rejected'); fetchData('sellers'); }
    catch { toast.error('Error'); }
  };

  const handleOrderStatus = async (id, status) => {
    try { await api.put(`/orders/${id}/status`, { status }); toast.success('Order updated'); fetchData('orders'); }
    catch { toast.error('Error'); }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); toast.success('Deleted'); fetchData('products'); }
    catch { toast.error('Error'); }
  };

  const TABS = ['dashboard', 'orders', 'products', 'users', 'sellers'];

  return (
    <div style={{ paddingTop: 80, maxWidth: 1300, margin: '0 auto', padding: '80px 2rem 3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ width: 48, height: 48, background: 'var(--violet)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>⚙️</div>
        <div><h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', margin: 0, fontSize: '1.8rem' }}>Admin Panel</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>Manage your entire marketplace</p></div>
      </div>

      <div style={s.tabs}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ ...s.tab, background: tab === t ? 'var(--violet)' : 'var(--bg-elevated)', color: tab === t ? '#fff' : 'var(--text-secondary)' }}>
            {t === 'sellers' && pendingSellers.length > 0 ? `Sellers (${pendingSellers.length})` : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Spinner size={40} /></div> : (
        <>
          {/* DASHBOARD */}
          {tab === 'dashboard' && stats && (
            <div>
              <div style={s.statsGrid}>
                <StatCard icon="👤" label="Total Users" value={stats.totalUsers} color="var(--accent)" />
                <StatCard icon="📦" label="Products" value={stats.totalProducts} color="var(--violet)" />
                <StatCard icon="🧾" label="Orders" value={stats.totalOrders} color="var(--info)" />
                <StatCard icon="💰" label="Revenue" value={`₹${(stats.totalRevenue || 0).toFixed(0)}`} color="var(--success)" />
              </div>
              {stats.pendingSellers > 0 && (
                <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ color: 'var(--warning)', margin: 0 }}>⏳ {stats.pendingSellers} seller(s) awaiting approval</p>
                  <Button variant="secondary" size="sm" onClick={() => setTab('sellers')}>Review →</Button>
                </div>
              )}
              <SectionHeader title="Recent Orders" />
              <div style={s.tableWrap}>
                <table style={s.table}><thead><tr>{['Order','Customer','Total','Status','Date'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
                <tbody>{(stats.recentOrders || []).map(o => <tr key={o._id}><td style={s.td}>#{o._id.slice(-6).toUpperCase()}</td><td style={s.td}>{o.user?.name}</td><td style={{ ...s.td, color: 'var(--success)', fontWeight: 700 }}>₹{o.totalPrice?.toFixed(0)}</td><td style={s.td}><Badge color={o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'error' : 'warning'}>{o.status}</Badge></td><td style={s.td}>{new Date(o.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <div style={s.tableWrap}>
              <table style={s.table}><thead><tr>{['Order','Customer','Total','Status','Update','Date'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>{orders.map(o => (
                <tr key={o._id}>
                  <td style={s.td}>#{o._id.slice(-6).toUpperCase()}</td>
                  <td style={s.td}>{o.user?.name}<br/><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.user?.email}</span></td>
                  <td style={{ ...s.td, color: 'var(--accent)', fontWeight: 700 }}>₹{o.totalPrice?.toFixed(0)}</td>
                  <td style={s.td}><Badge color={o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'error' : 'warning'}>{o.status}</Badge></td>
                  <td style={s.td}>
                    <select value={o.status} onChange={e => handleOrderStatus(o._id, e.target.value)} style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}>
                      {['pending','confirmed','processing','shipped','out_for_delivery','delivered','cancelled'].map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                  <td style={s.td}>{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}</tbody></table>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div style={s.tableWrap}>
              <table style={s.table}><thead><tr>{['Product','Category','Price','Stock','Seller','Action'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>{products.map(p => (
                <tr key={p._id}>
                  <td style={s.td}><div style={{ display: 'flex', gap: '0.7rem', alignItems: 'center' }}><img src={p.images[0]?.url || 'https://via.placeholder.com/40'} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} /><span style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{p.name}</span></div></td>
                  <td style={s.td}>{p.category}</td>
                  <td style={{ ...s.td, color: 'var(--accent)', fontWeight: 700 }}>₹{p.price}</td>
                  <td style={{ ...s.td, color: p.stock <= 5 ? 'var(--error)' : 'var(--success)', fontWeight: 600 }}>{p.stock}</td>
                  <td style={s.td}>{p.sellerStore?.storeName || '—'}</td>
                  <td style={s.td}><Button size="sm" variant="danger" onClick={() => handleDeleteProduct(p._id)}>Delete</Button></td>
                </tr>
              ))}</tbody></table>
            </div>
          )}

          {/* USERS */}
          {tab === 'users' && (
            <div style={s.tableWrap}>
              <table style={s.table}><thead><tr>{['User','Role','Status','Joined','Action'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>{users.map(u => (
                <tr key={u._id}>
                  <td style={s.td}><p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.88rem' }}>{u.name}</p><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</span></td>
                  <td style={s.td}><Badge color={u.role === 'admin' ? 'violet' : u.role === 'seller' ? 'accent' : 'neutral'}>{u.role}</Badge></td>
                  <td style={s.td}><Badge color={u.isActive ? 'success' : 'error'}>{u.isActive ? 'Active' : 'Suspended'}</Badge></td>
                  <td style={s.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={s.td}><Button size="sm" variant={u.isActive ? 'danger' : 'success'} onClick={() => handleToggleUser(u._id)}>{u.isActive ? 'Suspend' : 'Activate'}</Button></td>
                </tr>
              ))}</tbody></table>
            </div>
          )}

          {/* SELLERS */}
          {tab === 'sellers' && (
            <div>
              <SectionHeader title="Pending Seller Applications" subtitle={`${pendingSellers.length} awaiting review`} />
              {pendingSellers.length === 0 ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>✅ All caught up! No pending applications.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {pendingSellers.map(s => (
                    <div key={s._id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{ color: 'var(--text-primary)', margin: '0 0 0.3rem', fontFamily: 'var(--font-display)' }}>{s.storeName}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0 0 0.3rem' }}>by {s.user?.name} ({s.user?.email})</p>
                        {s.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.83rem', maxWidth: 500, margin: 0 }}>{s.description}</p>}
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.3rem' }}>Applied {new Date(s.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.8rem' }}>
                        <Button variant="success" onClick={() => handleApproveSeller(s._id, true)}>✓ Approve</Button>
                        <Button variant="danger" onClick={() => handleApproveSeller(s._id, false)}>✕ Reject</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const s = {
  tabs: { display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' },
  tab: { padding: '0.5rem 1.3rem', borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', transition: 'all 0.2s' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' },
  tableWrap: { border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: 'var(--bg-elevated)', color: 'var(--text-muted)', padding: '0.8rem 1rem', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid var(--border-subtle)', whiteSpace: 'nowrap' },
  td: { color: 'var(--text-secondary)', padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.87rem', verticalAlign: 'middle' },
};
