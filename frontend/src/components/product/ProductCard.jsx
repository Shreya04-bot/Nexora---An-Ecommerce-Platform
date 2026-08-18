import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { StarRating, Badge } from '../ui/index';
import { toast } from 'react-toastify';
import api from '../../utils/api';

function CountdownTimer({ endsAt }) {
  const calc = () => {
    const diff = new Date(endsAt) - new Date();
    if (diff <= 0) return null;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return { h, m, s };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const t = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  if (!time) return null;
  return (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
      {[['h', time.h], ['m', time.m], ['s', time.s]].map(([label, val]) => (
        <span key={label} style={{ background: 'var(--bg-void)', color: 'var(--accent)', fontSize: '0.7rem', fontWeight: 800, padding: '2px 5px', borderRadius: 4, animation: 'countdownTick 1s ease infinite', fontVariantNumeric: 'tabular-nums' }}>
          {String(val).padStart(2, '0')}{label}
        </span>
      ))}
    </div>
  );
}

export default function ProductCard({ product, view = 'grid' }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [wishlisted, setWishlisted] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const discount = product.deal?.isOnDeal ? product.deal.discount : product.comparePrice > product.price ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;
  const finalPrice = product.deal?.isOnDeal ? product.price * (1 - product.deal.discount / 100) : product.price;

  const handleAdd = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) return toast.error('Please login first');
    setAddLoading(true);
    try { await addToCart(product._id, 1); toast.success('Added to cart ✓'); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setAddLoading(false); }
  };

  const handleWishlist = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) return toast.error('Please login first');
    try {
      const { data } = await api.put(`/wishlist/${product._id}`);
      setWishlisted(data.wishlisted);
      toast.success(data.wishlisted ? 'Added to wishlist ♥' : 'Removed from wishlist');
    } catch { toast.error('Error'); }
  };

  if (view === 'list') return (
    <Link
      to={`/products/${product._id}`}
      style={{ ...ls.card, borderColor: hovered ? 'var(--border-bright)' : 'var(--border-subtle)', boxShadow: hovered ? 'var(--shadow-md)' : 'var(--shadow-sm)', transform: hovered ? 'translateY(-2px)' : 'none' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={ls.imgWrap}>
        <img src={product.images[0]?.url || 'https://via.placeholder.com/120'} alt={product.name} style={ls.img} />
      </div>
      <div style={ls.info}>
        <p style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', margin: 0 }}>{product.category}</p>
        <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600, margin: '0.3rem 0' }}>{product.name}</h3>
        <StarRating rating={product.rating} /><span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: '0.4rem' }}>({product.numReviews})</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
        <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.3rem' }}>₹{finalPrice.toFixed(0)}</span>
        {discount > 0 && <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.85rem' }}>₹{product.price.toFixed(0)}</span>}
        <button onClick={handleAdd} style={{ background: 'var(--gradient-primary)', color: '#fff', border: 'none', padding: '0.45rem 1rem', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}>Add to Cart</button>
      </div>
    </Link>
  );

  return (
    <Link
      to={`/products/${product._id}`}
      style={{ ...s.card, borderColor: hovered ? 'var(--accent-glow)' : 'var(--border-subtle)', boxShadow: hovered ? 'var(--shadow-glow)' : 'var(--shadow-sm)', transform: hovered ? 'translateY(-4px)' : 'none' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div style={s.imgWrap}>
        {!imgLoaded && <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />}
        <img
          src={product.images[0]?.url || 'https://via.placeholder.com/300'}
          alt={product.name}
          style={{ ...s.img, opacity: imgLoaded ? 1 : 0, transform: hovered ? 'scale(1.08)' : 'scale(1)' }}
          onLoad={() => setImgLoaded(true)}
        />
        {/* Overlays */}
        <div style={{ ...s.imgOverlay, opacity: hovered ? 1 : 0, transform: hovered ? 'translateX(0)' : 'translateX(6px)' }}>
          <button onClick={handleWishlist} style={{ ...s.overlayBtn, color: wishlisted ? '#ef4444' : '#fff' }}>{wishlisted ? '♥' : '♡'}</button>
        </div>
        {discount > 0 && <div style={s.discountBadge}>-{discount}%</div>}
        {product.deal?.isOnDeal && product.deal?.endsAt && (
          <div style={s.dealTimer}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginRight: '4px' }}>⚡</span>
            <CountdownTimer endsAt={product.deal.endsAt} />
          </div>
        )}
        {product.stock === 0 && <div style={s.outOfStock}>Out of Stock</div>}
        {product.freeShipping && <div style={{ ...s.freeShip, top: discount > 0 ? 36 : 10 }}>FREE SHIP</div>}

        {/* Quick add reveal */}
        <div style={{ ...s.quickAdd, opacity: hovered && product.stock !== 0 ? 1 : 0, transform: hovered ? 'translateY(0)' : 'translateY(8px)' }}>
          <button onClick={handleAdd} disabled={product.stock === 0 || addLoading} style={s.quickAddBtn}>
            {addLoading ? '...' : '+ Quick Add'}
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={s.body}>
        <p style={s.category}>{product.category}</p>
        <h3 style={s.name}>{product.name}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
          <StarRating rating={product.rating} size={12} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>({product.numReviews})</span>
          {product.sold > 50 && <Badge color="success" size="sm">{product.sold}+ sold</Badge>}
        </div>
        <div style={s.priceRow}>
          <div>
            <span style={s.price}>₹{finalPrice.toFixed(0)}</span>
            {discount > 0 && <span style={s.comparePrice}>₹{product.price.toFixed(0)}</span>}
          </div>
          <button onClick={handleAdd} disabled={product.stock === 0 || addLoading} style={{ ...s.addBtn, opacity: product.stock === 0 ? 0.4 : 1, transform: hovered ? 'scale(1.08)' : 'scale(1)' }}>
            {addLoading ? '...' : '+'}
          </button>
        </div>
        {product.sellerStore && (
          <p style={s.sellerTag}>🏪 {product.sellerStore.storeName}</p>
        )}
      </div>
    </Link>
  );
}

const s = {
  card: { display: 'flex', flexDirection: 'column', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', transition: 'all 0.3s var(--ease)', textDecoration: 'none', cursor: 'pointer', position: 'relative' },
  imgWrap: { position: 'relative', paddingTop: '70%', overflow: 'hidden', background: 'var(--bg-elevated)' },
  img: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s var(--ease)' },
  imgOverlay: { position: 'absolute', top: 8, right: 8, display: 'flex', flexDirection: 'column', gap: 6, transition: 'opacity 0.2s var(--ease), transform 0.2s var(--ease)', zIndex: 2 },
  overlayBtn: { width: 32, height: 32, borderRadius: '50%', background: 'rgba(10,14,30,0.65)', border: 'none', fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' },
  discountBadge: { position: 'absolute', top: 10, left: 10, background: 'var(--gradient-warm)', color: '#fff', fontSize: '0.7rem', fontWeight: 800, padding: '3px 8px', borderRadius: 'var(--radius-sm)' },
  dealTimer: { position: 'absolute', bottom: 8, left: 8, background: 'rgba(10,14,30,0.78)', padding: '4px 8px', borderRadius: 6, display: 'flex', alignItems: 'center', backdropFilter: 'blur(8px)' },
  outOfStock: { position: 'absolute', inset: 0, background: 'rgba(10,14,30,0.68)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.9rem' },
  freeShip: { position: 'absolute', top: 36, left: 10, background: 'var(--success)', color: '#fff', fontSize: '0.62rem', fontWeight: 800, padding: '2px 6px', borderRadius: 4, letterSpacing: '0.05em' },
  quickAdd: { position: 'absolute', left: 8, right: 8, bottom: 8, transition: 'all 0.25s var(--ease)', zIndex: 2 },
  quickAddBtn: { width: '100%', background: 'var(--gradient-primary)', color: '#fff', border: 'none', padding: '0.55rem', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', boxShadow: 'var(--shadow-glow)' },
  body: { padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  category: { color: 'var(--accent)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 },
  name: { color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '0.3rem' },
  priceRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
  price: { color: 'var(--accent)', fontWeight: 800, fontSize: '1.15rem' },
  comparePrice: { color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.8rem', marginLeft: '0.4rem' },
  addBtn: { width: 34, height: 34, borderRadius: 'var(--radius-md)', background: 'var(--gradient-primary)', color: '#fff', border: 'none', fontWeight: 800, fontSize: '1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s var(--ease)' },
  sellerTag: { color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '0.3rem' },
};
const ls = {
  card: { display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1rem', textDecoration: 'none', transition: 'all 0.25s var(--ease)' },
  imgWrap: { width: 100, height: 100, borderRadius: 'var(--radius-md)', overflow: 'hidden', flexShrink: 0 },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  info: { flex: 1 },
};
