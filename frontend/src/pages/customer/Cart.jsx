import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { Button, EmptyState, Badge } from '../../components/ui/index';
import { toast } from 'react-toastify';

export default function Cart() {
  const { cart, removeFromCart, addToCart, totalPrice, totalItems } = useCart();
  const nav = useNavigate();

  const tax = totalPrice * 0.18;
  const shipping = totalPrice > 999 ? 0 : 49;
  const total = totalPrice + tax + shipping;

  if (!cart.items?.length) return (
    <div style={{ paddingTop: 80, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <EmptyState icon="🛒" title="Your cart is empty" description="Looks like you haven't added anything yet. Explore our products!" action={<Link to="/products"><Button size="lg">Browse Products</Button></Link>} />
    </div>
  );

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={s.page}>
        <div style={s.header}>
          <h1 style={s.title}>Shopping Cart</h1>
          <Badge color="accent">{totalItems} items</Badge>
        </div>

        <div style={s.layout}>
          {/* Items */}
          <div style={s.items}>
            {cart.items.map((item, idx) => {
              const pid = item.product?._id || item.product;
              return (
                <div key={pid || idx} style={s.itemCard} className="fade-up">
                  <Link to={`/products/${pid}`}>
                    <img src={item.image || 'https://via.placeholder.com/100'} alt={item.name} style={s.img} />
                  </Link>
                  <div style={s.itemInfo}>
                    <Link to={`/products/${pid}`} style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem', textDecoration: 'none' }}>{item.name}</Link>
                    <p style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.1rem', margin: '0.3rem 0' }}>₹{item.price?.toFixed(0)}</p>
                  </div>
                  <div style={s.itemActions}>
                    <div style={s.qtyRow}>
                      <button onClick={() => { if (item.qty > 1) addToCart(pid, item.qty - 1); }} style={s.qBtn}>−</button>
                      <span style={s.qty}>{item.qty}</span>
                      <button onClick={() => addToCart(pid, item.qty + 1)} style={s.qBtn}>+</button>
                    </div>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 700, textAlign: 'right', margin: '0.5rem 0 0' }}>₹{(item.price * item.qty).toFixed(0)}</p>
                    <button onClick={async () => { try { await removeFromCart(pid); toast.info('Removed'); } catch { toast.error('Error'); } }} style={s.removeBtn}>Remove</button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div style={s.summary}>
            <h3 style={s.summaryTitle}>Order Summary</h3>
            <div style={s.summaryRows}>
              <div style={s.row}><span>Subtotal ({totalItems} items)</span><span>₹{totalPrice.toFixed(0)}</span></div>
              <div style={s.row}>
                <span>Shipping</span>
                <span style={{ color: shipping === 0 ? 'var(--success)' : 'var(--text-primary)' }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              {shipping > 0 && <p style={s.freeShipNote}>Add ₹{(999 - totalPrice).toFixed(0)} more for FREE shipping</p>}
              <div style={s.row}><span>Tax (18% GST)</span><span>₹{tax.toFixed(0)}</span></div>
            </div>
            <div style={s.totalRow}>
              <span style={{ fontWeight: 700 }}>Total</span>
              <span style={{ color: 'var(--accent)', fontSize: '1.4rem', fontWeight: 800 }}>₹{total.toFixed(0)}</span>
            </div>
            <Button fullWidth size="lg" onClick={() => nav('/checkout')} style={{ marginTop: '1.2rem' }}>Proceed to Checkout →</Button>
            <Link to="/products" style={s.continueShopping}>← Continue Shopping</Link>

            {/* Trust badges */}
            <div style={s.trustBadges}>
              {['🔒 Secure Checkout', '↩️ Easy Returns', '🚚 Fast Delivery'].map(b => (
                <span key={b} style={s.trustBadge}>{b}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '2rem' },
  header: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' },
  title: { fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--text-primary)', margin: 0 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' },
  items: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  itemCard: { display: 'grid', gridTemplateColumns: '100px 1fr auto', gap: '1.2rem', alignItems: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.2rem', transition: 'border-color 0.2s' },
  img: { width: 100, height: 100, objectFit: 'cover', borderRadius: 'var(--radius-md)' },
  itemInfo: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  itemActions: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.3rem' },
  qtyRow: { display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.2rem 0.5rem' },
  qBtn: { background: 'transparent', color: 'var(--text-primary)', border: 'none', width: 26, height: 26, borderRadius: 6, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  qty: { color: 'var(--text-primary)', fontWeight: 700, minWidth: 24, textAlign: 'center', fontSize: '0.9rem' },
  removeBtn: { background: 'transparent', color: 'var(--error)', border: 'none', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600, padding: '0.2rem 0' },
  summary: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '1.8rem', position: 'sticky', top: 90 },
  summaryTitle: { fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1.2rem', margin: '0 0 1.2rem' },
  summaryRows: { display: 'flex', flexDirection: 'column', gap: '0.7rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' },
  row: { display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.9rem' },
  freeShipNote: { color: 'var(--success)', fontSize: '0.78rem', margin: 0 },
  totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0 0' },
  continueShopping: { display: 'block', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '1rem' },
  trustBadges: { display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '1.2rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' },
  trustBadge: { color: 'var(--text-muted)', fontSize: '0.78rem' },
};
