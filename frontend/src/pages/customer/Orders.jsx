import { useState, useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import { Badge, Spinner, EmptyState, Button } from '../../components/ui/index';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_ICONS = { pending: '🕐', confirmed: '✅', processing: '⚙️', shipped: '📦', out_for_delivery: '🚚', delivered: '🎉', cancelled: '❌', refunded: '↩️' };
const STATUS_COLORS = { pending: 'warning', confirmed: 'info', processing: 'violet', shipped: 'accent', out_for_delivery: 'accent', delivered: 'success', cancelled: 'error', refunded: 'neutral' };

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/mine').then(r => setOrders(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><Spinner size={40} /></div>;

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={s.page}>
        <h1 style={s.title}>My Orders</h1>
        {orders.length === 0 ? (
          <EmptyState icon="📦" title="No orders yet" description="Once you place an order, it'll appear here." action={<Link to="/products"><Button>Start Shopping</Button></Link>} />
        ) : (
          <div style={s.list}>
            {orders.map((o, i) => (
              <Link key={o._id} to={`/orders/${o._id}`} style={s.orderCard} className="fade-up" style2={{ animationDelay: `${i * 0.06}s` }}>
                <div style={s.orderLeft}>
                  <span style={s.orderId}>#{o._id.slice(-8).toUpperCase()}</span>
                  <span style={s.orderDate}>{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
                <div style={s.orderMid}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {o.items?.slice(0, 3).map((item, idx) => (
                      <img key={idx} src={item.image || 'https://via.placeholder.com/48'} alt="" style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }} />
                    ))}
                    {o.items?.length > 3 && <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>+{o.items.length - 3}</div>}
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{o.items?.length} item{o.items?.length !== 1 ? 's' : ''}</span>
                </div>
                <div style={s.orderRight}>
                  <Badge color={STATUS_COLORS[o.status] || 'neutral'}>{STATUS_ICONS[o.status]} {o.status}</Badge>
                  <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.1rem' }}>₹{o.totalPrice?.toFixed(0)}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>View Details →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const isSuccess = searchParams.get('success') === 'true';

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => setOrder(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><Spinner size={40} /></div>;
  if (!order) return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Order not found.</div>;

  const currentStep = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={s.page}>
        {isSuccess && (
          <div style={s.successBanner} className="fade-up">
            🎉 <strong>Order placed successfully!</strong> You'll receive a confirmation email shortly.
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={s.title}>Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.88rem' }}>Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <Badge color={STATUS_COLORS[order.status] || 'neutral'} size="lg">{STATUS_ICONS[order.status]} {order.status.replace(/_/g, ' ')}</Badge>
        </div>

        {/* Progress tracker */}
        {!isCancelled && (
          <div style={s.tracker}>
            {STATUS_STEPS.map((step, i) => {
              const done = i <= currentStep;
              const active = i === currentStep;
              return (
                <div key={step} style={s.trackerStep}>
                  <div style={{ ...s.trackerDot, background: done ? 'var(--accent)' : 'var(--bg-elevated)', border: `2px solid ${done ? 'var(--accent)' : 'var(--border-mid)'}`, boxShadow: active ? '0 0 0 4px var(--accent-glow)' : 'none' }}>
                    {done ? (active ? STATUS_ICONS[step] : '✓') : '○'}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: done ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: done ? 600 : 400, textAlign: 'center', textTransform: 'capitalize', marginTop: '0.3rem' }}>{step.replace(/_/g, ' ')}</span>
                  {i < STATUS_STEPS.length - 1 && <div style={{ ...s.trackerLine, background: i < currentStep ? 'var(--accent)' : 'var(--border-subtle)' }} />}
                </div>
              );
            })}
          </div>
        )}

        <div style={s.detailGrid}>
          {/* Items */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>Order Items</h3>
            {order.items?.map((item, i) => (
              <div key={i} style={s.itemRow}>
                <img src={item.image || 'https://via.placeholder.com/64'} alt={item.name} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 10 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: '0 0 0.2rem', fontSize: '0.9rem' }}>{item.name}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>Qty: {item.qty} × ₹{item.price?.toFixed(0)}</p>
                </div>
                <span style={{ color: 'var(--accent)', fontWeight: 800 }}>₹{(item.price * item.qty).toFixed(0)}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Shipping */}
            <div style={s.card}>
              <h3 style={s.cardTitle}>📍 Shipping Address</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
                {order.shippingAddress?.street}<br />
                {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}<br />
                {order.shippingAddress?.country}<br />
                📞 {order.shippingAddress?.phone}
              </p>
              {order.trackingNumber && <p style={{ color: 'var(--accent)', fontWeight: 600, marginTop: '0.8rem', fontSize: '0.88rem' }}>🔍 Tracking: {order.trackingNumber}</p>}
            </div>

            {/* Payment Summary */}
            <div style={s.card}>
              <h3 style={s.cardTitle}>💰 Payment Summary</h3>
              {[['Items', `₹${order.itemsPrice?.toFixed(0)}`], ['Shipping', order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`], ['Tax', `₹${order.taxPrice?.toFixed(0)}`]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '0.5rem' }}>
                  <span>{k}</span><span>{v}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.8rem', marginTop: '0.5rem' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Total</span>
                <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.2rem' }}>₹{order.totalPrice?.toFixed(0)}</span>
              </div>
              <div style={{ marginTop: '0.8rem' }}>
                <Badge color={order.isPaid ? 'success' : 'error'}>{order.isPaid ? '✅ Paid' : '⏳ Unpaid'}</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        {order.timeline?.length > 0 && (
          <div style={{ ...s.card, marginTop: '1.5rem' }}>
            <h3 style={s.cardTitle}>📋 Order Timeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {[...order.timeline].reverse().map((t, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: i === 0 ? 'var(--accent)' : 'var(--border-mid)', marginTop: 5, flexShrink: 0 }} />
                  <div>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: '0 0 0.1rem', fontSize: '0.88rem', textTransform: 'capitalize' }}>{t.status?.replace(/_/g, ' ')}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>{t.message} · {new Date(t.time).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/orders"><Button variant="secondary">← Back to Orders</Button></Link>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 1000, margin: '0 auto', padding: '2rem' },
  title: { fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--text-primary)', margin: 0 },
  successBanner: { background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.5rem', color: 'var(--success)', marginBottom: '1.5rem', fontSize: '0.95rem' },
  list: { display: 'flex', flexDirection: 'column', gap: '0.8rem' },
  orderCard: { display: 'flex', alignItems: 'center', gap: '2rem', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.2rem 1.5rem', textDecoration: 'none', transition: 'all 0.2s', flexWrap: 'wrap' },
  orderLeft: { display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 140 },
  orderId: { color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '1rem' },
  orderDate: { color: 'var(--text-muted)', fontSize: '0.78rem' },
  orderMid: { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  orderRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' },
  tracker: { display: 'flex', alignItems: 'flex-start', marginBottom: '2.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '2rem' },
  trackerStep: { display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative' },
  trackerDot: { width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, transition: 'all 0.3s', zIndex: 1, color: '#fff' },
  trackerLine: { position: 'absolute', top: 18, left: '50%', width: '100%', height: 2, transition: 'background 0.5s' },
  detailGrid: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' },
  card: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' },
  cardTitle: { fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1rem', margin: '0 0 1.2rem', fontWeight: 700 },
  itemRow: { display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '0.8rem', marginBottom: '0.8rem', borderBottom: '1px solid var(--border-subtle)' },
};
