import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Button, Input } from '../../components/ui/index';
import { toast } from 'react-toastify';

const STEPS = ['Address', 'Payment', 'Review'];

export default function Checkout() {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [addr, setAddr] = useState({
    street: user?.address?.street || '', city: user?.address?.city || '',
    state: user?.address?.state || '', zip: user?.address?.zip || '',
    country: user?.address?.country || 'India', phone: user?.phone || '',
  });

  const tax = totalPrice * 0.18;
  const shipping = totalPrice > 999 ? 0 : 49;
  const total = totalPrice + tax + shipping;

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const items = cart.items.map(i => ({
        product: i.product?._id || i.product,
        seller: i.seller,
        name: i.name, image: i.image, price: i.price, qty: i.qty,
      }));
      const { data: order } = await api.post('/orders', { items, shippingAddress: addr, paymentMethod: 'stripe' });
      // Simulate payment (replace with Stripe Elements in production)
      await api.put(`/orders/${order._id}/pay`, { id: 'pay_' + Date.now(), status: 'succeeded', email: user.email });
      await clearCart();
      toast.success('🎉 Order placed successfully!');
      nav(`/orders/${order._id}?success=true`);
    } catch (e) { toast.error(e.response?.data?.message || 'Order failed. Try again.'); }
    finally { setLoading(false); }
  };

  const addrValid = addr.street && addr.city && addr.state && addr.zip && addr.phone;

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={s.page}>
        <h1 style={s.title}>Checkout</h1>

        {/* Step indicator */}
        <div style={s.steps}>
          {STEPS.map((label, i) => (
            <div key={i} style={s.stepGroup}>
              <div style={{ ...s.stepDot, background: step > i ? 'var(--success)' : step === i ? 'var(--accent)' : 'var(--bg-elevated)', color: step >= i ? '#fff' : 'var(--text-muted)', border: step === i ? '2px solid var(--accent)' : '2px solid var(--border-mid)' }}>
                {step > i ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '0.8rem', color: step === i ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: step === i ? 700 : 400 }}>{label}</span>
              {i < STEPS.length - 1 && <div style={s.stepConnector} />}
            </div>
          ))}
        </div>

        <div style={s.layout}>
          {/* Left: Forms */}
          <div style={s.formSection}>
            {/* Step 0: Address */}
            {step === 0 && (
              <div style={s.card} className="fade-up">
                <h2 style={s.cardTitle}>📍 Shipping Address</h2>
                <div style={s.formGrid}>
                  <Input label="Street Address *" placeholder="123 Main Street" value={addr.street} onChange={e => setAddr({ ...addr, street: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                  <Input label="City *" placeholder="Mumbai" value={addr.city} onChange={e => setAddr({ ...addr, city: e.target.value })} />
                  <Input label="State *" placeholder="Maharashtra" value={addr.state} onChange={e => setAddr({ ...addr, state: e.target.value })} />
                  <Input label="PIN Code *" placeholder="400001" value={addr.zip} onChange={e => setAddr({ ...addr, zip: e.target.value })} />
                  <Input label="Country" placeholder="India" value={addr.country} onChange={e => setAddr({ ...addr, country: e.target.value })} />
                  <Input label="Phone *" type="tel" placeholder="+91 98765 43210" value={addr.phone} onChange={e => setAddr({ ...addr, phone: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                </div>
                <Button fullWidth size="lg" onClick={() => setStep(1)} disabled={!addrValid} style={{ marginTop: '1.5rem' }}>Continue to Payment →</Button>
              </div>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <div style={s.card} className="fade-up">
                <h2 style={s.cardTitle}>💳 Payment Method</h2>
                <div style={s.payOption}>
                  <div style={s.paySelected}>
                    <span style={{ fontSize: '1.5rem' }}>💳</span>
                    <div>
                      <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0 }}>Credit / Debit Card</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>Secured by Stripe — Visa, Mastercard, RuPay</p>
                    </div>
                    <span style={{ marginLeft: 'auto', color: 'var(--accent)', fontSize: '1.2rem' }}>✓</span>
                  </div>
                </div>
                <div style={s.stripeBox}>
                  <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.5rem', fontSize: '0.88rem', fontWeight: 600 }}>Card Details</p>
                  <div style={{ border: '1px dashed var(--border-mid)', borderRadius: 'var(--radius-md)', padding: '1.2rem', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                    🔒 Stripe Elements loads here in production.<br />
                    <span style={{ fontSize: '0.78rem' }}>Replace this with {'<CardElement />'} from @stripe/react-stripe-js</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <Button variant="secondary" onClick={() => setStep(0)}>← Back</Button>
                  <Button fullWidth size="lg" onClick={() => setStep(2)}>Review Order →</Button>
                </div>
              </div>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div style={s.card} className="fade-up">
                <h2 style={s.cardTitle}>📋 Review Your Order</h2>
                <div style={s.reviewSection}>
                  <p style={s.reviewLabel}>SHIPPING TO</p>
                  <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{addr.street}, {addr.city}, {addr.state} {addr.zip}, {addr.country}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>📞 {addr.phone}</p>
                </div>
                <div style={s.reviewSection}>
                  <p style={s.reviewLabel}>ITEMS ({cart.items?.length})</p>
                  {cart.items?.map((item, i) => (
                    <div key={i} style={s.reviewItem}>
                      <img src={item.image} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8 }} />
                      <span style={{ flex: 1, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{item.name} <span style={{ color: 'var(--text-muted)' }}>× {item.qty}</span></span>
                      <span style={{ color: 'var(--accent)', fontWeight: 700 }}>₹{(item.price * item.qty).toFixed(0)}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
                  <Button fullWidth size="lg" loading={loading} onClick={handlePlaceOrder}>Place Order · ₹{total.toFixed(0)}</Button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Summary */}
          <div style={s.summary}>
            <h3 style={s.summaryTitle}>Order Summary</h3>
            {cart.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.6rem' }}>
                <span>{item.name} × {item.qty}</span>
                <span>₹{(item.price * item.qty).toFixed(0)}</span>
              </div>
            ))}
            <div style={s.divider} />
            {[['Subtotal', `₹${totalPrice.toFixed(0)}`], ['Shipping', shipping === 0 ? 'FREE' : `₹${shipping}`], ['Tax (GST 18%)', `₹${tax.toFixed(0)}`]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '0.5rem' }}>
                <span>{k}</span><span style={{ color: k === 'Shipping' && shipping === 0 ? 'var(--success)' : 'inherit' }}>{v}</span>
              </div>
            ))}
            <div style={s.divider} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Total</span>
              <span style={{ color: 'var(--accent)', fontSize: '1.5rem', fontWeight: 800 }}>₹{total.toFixed(0)}</span>
            </div>
            <div style={s.secureNote}>🔒 SSL secured · 256-bit encryption</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '2rem' },
  title: { fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--text-primary)', marginBottom: '2rem' },
  steps: { display: 'flex', alignItems: 'center', marginBottom: '2.5rem', gap: 0 },
  stepGroup: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  stepDot: { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 700, transition: 'all 0.3s', flexShrink: 0 },
  stepConnector: { width: 60, height: 2, background: 'var(--border-subtle)', margin: '0 0.5rem' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' },
  formSection: {},
  card: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '2rem' },
  cardTitle: { fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1.2rem', margin: '0 0 1.5rem' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  payOption: { marginBottom: '1.2rem' },
  paySelected: { display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--accent-subtle)', border: '2px solid var(--accent)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.2rem' },
  stripeBox: { background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.2rem' },
  reviewSection: { marginBottom: '1.2rem', paddingBottom: '1.2rem', borderBottom: '1px solid var(--border-subtle)' },
  reviewLabel: { color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' },
  reviewItem: { display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.6rem' },
  summary: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: '1.8rem', position: 'sticky', top: 90 },
  summaryTitle: { fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '1.1rem', margin: '0 0 1rem' },
  divider: { height: 1, background: 'var(--border-subtle)', margin: '1rem 0' },
  secureNote: { color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' },
};
