import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Button, Card, Badge, Spinner, SectionHeader } from '../../components/ui/index';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

function StatCard({ icon, label, value, sub, color = 'accent' }) {
  const colors = { accent: 'var(--accent)', violet: 'var(--violet)', success: 'var(--success)', error: 'var(--error)' };
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <span style={{ fontSize: '1.8rem' }}>{icon}</span>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>{label}</p>
      <p style={{ color: colors[color], fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, margin: 0 }}>{value}</p>
      {sub && <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', margin: 0 }}>{sub}</p>}
    </div>
  );
}

const EMPTY_PRODUCT = { name: '', description: '', price: '', comparePrice: '', category: '', brand: '', stock: '', featured: false, freeShipping: false, tags: '', images: [], 'deal.isOnDeal': false, 'deal.discount': '', 'deal.endsAt': '' };

export default function SellerDashboard() {
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [editId, setEditId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [dash, prods] = await Promise.all([api.get('/seller/dashboard'), api.get('/products?seller=' + user._id + '&limit=50')]);
      setData(dash.data); setProducts(prods.data.products || []);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (form.images.length + files.length > 6) return toast.error('Max 6 images per product');
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('images', f));
      const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm(f => ({ ...f, images: [...f.images, ...res.data.images] }));
      toast.success('Image(s) uploaded');
    } catch (err) { toast.error(err.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const removeImage = (idx) => setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));

  const handleProductSubmit = async () => {
    if (!form.name || !form.price) return toast.error('Name and price are required');
    if (!form.images.length) return toast.error('Please upload at least one product image');
    setSubmitting(true);
    try {
      const payload = { ...form, price: Number(form.price), comparePrice: Number(form.comparePrice) || 0, stock: Number(form.stock) || 0, tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [], images: form.images, deal: { isOnDeal: form['deal.isOnDeal'], discount: Number(form['deal.discount']) || 0, endsAt: form['deal.endsAt'] || null } };
      if (editId) { await api.put(`/products/${editId}`, payload); toast.success('Product updated!'); }
      else { await api.post('/products', payload); toast.success('Product created!'); }
      setForm(EMPTY_PRODUCT); setEditId(null); fetchAll();
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); toast.success('Deleted'); fetchAll(); }
    catch { toast.error('Error deleting'); }
  };

  const startEdit = (p) => {
    setEditId(p._id);
    setForm({ ...EMPTY_PRODUCT, name: p.name, description: p.description, price: p.price, comparePrice: p.comparePrice || '', category: p.category, brand: p.brand || '', stock: p.stock, featured: p.featured, freeShipping: p.freeShipping, tags: p.tags?.join(', ') || '', images: p.images || [], 'deal.isOnDeal': p.deal?.isOnDeal || false, 'deal.discount': p.deal?.discount || '', 'deal.endsAt': p.deal?.endsAt ? new Date(p.deal.endsAt).toISOString().slice(0, 16) : '' });
    setTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><Spinner size={48} /></div>;

  const isApproved = data?.seller?.isApproved;

  return (
    <div style={{ paddingTop: 80, maxWidth: 1200, margin: '0 auto', padding: '80px 2rem 3rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-lg)', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', overflow: 'hidden' }}>
          {data?.seller?.logo ? <img src={data.seller.logo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏪'}
        </div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1.8rem', margin: 0 }}>{data?.seller?.storeName || 'Your Store'}</h1>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.3rem' }}>
            {isApproved ? <Badge color="success">✓ Approved</Badge> : <Badge color="warning">⏳ Pending Approval</Badge>}
            <Badge color="neutral">Seller</Badge>
          </div>
        </div>
      </div>

      {!isApproved && (
        <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.5rem', marginBottom: '1.5rem', color: 'var(--warning)' }}>
          ⚠️ Your store is pending admin approval. You can add products but they won't be visible to customers until approved.
        </div>
      )}

      {/* Tabs */}
      <div style={s.tabs}>
        {['overview', 'products', 'orders', 'add'].map(t => (
          <button key={t} onClick={() => { setTab(t); if (t !== 'add') { setEditId(null); setForm(EMPTY_PRODUCT); } }} style={{ ...s.tab, background: tab === t ? 'var(--accent)' : 'var(--bg-elevated)', color: tab === t ? '#fff' : 'var(--text-secondary)' }}>
            {t === 'add' ? (editId ? '✏️ Edit Product' : '+ Add Product') : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div>
          <div style={s.statsGrid}>
            <StatCard icon="📦" label="Total Products" value={data?.totalProducts || 0} color="accent" />
            <StatCard icon="💰" label="Total Revenue" value={`₹${(data?.totalRevenue || 0).toFixed(0)}`} color="success" />
            <StatCard icon="🧾" label="Recent Orders" value={data?.recentOrders?.length || 0} color="violet" />
            <StatCard icon="⚠️" label="Low Stock" value={data?.lowStock?.length || 0} sub="Items with ≤5 stock" color="error" />
          </div>
          {data?.lowStock?.length > 0 && (
            <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-lg)', padding: '1.2rem 1.5rem', marginTop: '1.5rem' }}>
              <p style={{ color: 'var(--error)', fontWeight: 700, marginBottom: '0.8rem' }}>⚠️ Low Stock Alert</p>
              {data.lowStock.map(p => (
                <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.88rem', padding: '0.3rem 0', borderBottom: '1px solid rgba(239,68,68,0.1)' }}>
                  <span>{p.name}</span><span style={{ color: 'var(--error)', fontWeight: 700 }}>{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
          {data?.recentOrders?.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <SectionHeader title="Recent Orders" />
              <div style={s.tableWrap}>
                <table style={s.table}><thead><tr>{['Order ID','Customer','Amount','Status'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
                <tbody>{data.recentOrders.map(o => <tr key={o._id}><td style={s.td}>#{o._id.slice(-6).toUpperCase()}</td><td style={s.td}>{o.user?.name}</td><td style={{ ...s.td, color: 'var(--accent)', fontWeight: 700 }}>₹{o.totalPrice?.toFixed(0)}</td><td style={s.td}><Badge color={o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'error' : 'warning'}>{o.status}</Badge></td></tr>)}</tbody></table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div>
          <SectionHeader title="Your Products" subtitle={`${products.length} products in your store`} action={<Button onClick={() => setTab('add')}>+ Add New</Button>} />
          <div style={s.tableWrap}>
            <table style={s.table}>
              <thead><tr>{['Product','Category','Price','Stock','Status','Actions'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id} style={{ transition: 'background 0.15s' }}>
                    <td style={s.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <img src={p.images[0]?.url || 'https://via.placeholder.com/48'} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }} />
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.88rem' }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={s.td}>{p.category}</td>
                    <td style={{ ...s.td, color: 'var(--accent)', fontWeight: 700 }}>₹{p.price}</td>
                    <td style={{ ...s.td, color: p.stock <= 5 ? 'var(--error)' : 'var(--success)', fontWeight: 600 }}>{p.stock}</td>
                    <td style={s.td}><Badge color={p.isActive ? 'success' : 'error'}>{p.isActive ? 'Active' : 'Hidden'}</Badge></td>
                    <td style={s.td}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Button size="sm" variant="secondary" onClick={() => startEdit(p)}>Edit</Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete(p._id)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div>
          <SectionHeader title="Your Orders" />
          {data?.recentOrders?.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No orders yet.</p> : (
            <div style={s.tableWrap}>
              <table style={s.table}><thead><tr>{['Order','Customer','Total','Status','Date'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
              <tbody>{(data?.recentOrders || []).map(o => <tr key={o._id}><td style={s.td}>#{o._id.slice(-6).toUpperCase()}</td><td style={s.td}>{o.user?.name}</td><td style={{ ...s.td, color: 'var(--accent)', fontWeight: 700 }}>₹{o.totalPrice?.toFixed(0)}</td><td style={s.td}><Badge color={o.status === 'delivered' ? 'success' : 'warning'}>{o.status}</Badge></td><td style={s.td}>{new Date(o.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ADD/EDIT PRODUCT */}
      {tab === 'add' && (
        <div style={s.formCard}>
          <SectionHeader title={editId ? 'Edit Product' : 'Add New Product'} subtitle="Fill in the details below" />
          <div style={s.formGrid}>
            {[['Product Name *', 'name', 'text'], ['Category *', 'category', 'text'], ['Brand', 'brand', 'text'], ['Price (₹) *', 'price', 'number'], ['Compare Price (₹)', 'comparePrice', 'number'], ['Stock *', 'stock', 'number']].map(([label, field, type]) => (
              <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>
                <input type={type} placeholder={label.replace(' *', '')} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '1rem' }}>
            <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Description *</label>
            <textarea placeholder="Describe your product..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ minHeight: 100, resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '1rem' }}>
            <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Tags (comma separated)</label>
            <input placeholder="e.g. wireless, bluetooth, earbuds" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '1rem' }}>
            <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Product Images * (up to 6)</label>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {form.images.map((img, i) => (
                <div key={img.public_id || i} style={{ position: 'relative', width: 80, height: 80 }}>
                  <img src={img.url} alt="" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-subtle)' }} />
                  <button type="button" onClick={() => removeImage(i)} style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: '50%', background: 'var(--error)', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.7rem', lineHeight: 1 }}>✕</button>
                </div>
              ))}
              {form.images.length < 6 && (
                <label style={{ width: 80, height: 80, border: '2px dashed var(--border-subtle)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: uploading ? 'wait' : 'pointer', color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>
                  {uploading ? <Spinner size={18} /> : '+ Add'}
                  <input type="file" accept="image/*" multiple onChange={handleImageSelect} disabled={uploading} style={{ display: 'none' }} />
                </label>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '2rem', marginTop: '1.2rem', flexWrap: 'wrap' }}>
            {[['featured', 'Featured Product'], ['freeShipping', 'Free Shipping'], ['deal.isOnDeal', 'Flash Deal']].map(([field, label]) => (
              <label key={field} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={form[field]} onChange={e => setForm({...form, [field]: e.target.checked})} style={{ width: 16, height: 16 }} /> {label}
              </label>
            ))}
          </div>
          {form['deal.isOnDeal'] && (
            <div style={{ ...s.formGrid, marginTop: '1rem', background: 'rgba(239,68,68,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.15)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--error)', fontWeight: 500 }}>Discount %</label>
                <input type="number" placeholder="e.g. 30" value={form['deal.discount']} onChange={e => setForm({...form, 'deal.discount': e.target.value})} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.82rem', color: 'var(--error)', fontWeight: 500 }}>Deal Ends At</label>
                <input type="datetime-local" value={form['deal.endsAt']} onChange={e => setForm({...form, 'deal.endsAt': e.target.value})} />
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <Button size="lg" loading={submitting} onClick={handleProductSubmit}>{editId ? 'Update Product' : 'Create Product'}</Button>
            {editId && <Button variant="secondary" onClick={() => { setEditId(null); setForm(EMPTY_PRODUCT); setTab('products'); }}>Cancel</Button>}
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  tabs: { display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' },
  tab: { padding: '0.5rem 1.2rem', borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', transition: 'all 0.2s' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  tableWrap: { overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { background: 'var(--bg-elevated)', color: 'var(--text-muted)', padding: '0.8rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border-subtle)' },
  td: { color: 'var(--text-secondary)', padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.88rem' },
  formCard: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '2rem' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
};