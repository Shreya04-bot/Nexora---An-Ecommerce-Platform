import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Button, StarRating, Badge, Spinner } from '../components/ui/index';
import ProductCard from '../components/product/ProductCard';
import { toast } from 'react-toastify';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState('details');
  const [wishlisted, setWishlisted] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    setProduct(null);
    Promise.all([
      api.get(`/products/${id}`),
      api.get(`/reviews/${id}`),
      api.get(`/products/${id}/recommendations`),
    ]).then(([p, r, rec]) => {
      setProduct(p.data); setReviews(r.data); setRecommendations(rec.data);
    }).catch(() => {});
  }, [id]);

  if (!product) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}><Spinner size={48} /></div>;

  const discount = product.comparePrice > product.price ? Math.round((1 - product.price / product.comparePrice) * 100) : product.deal?.isOnDeal ? product.deal.discount : 0;
  const finalPrice = product.deal?.isOnDeal ? product.price * (1 - product.deal.discount / 100) : product.price;
  const savings = product.comparePrice > product.price ? product.comparePrice - product.price : 0;

  const handleAddToCart = async () => {
    if (!user) return toast.error('Please login first');
    setAddLoading(true);
    try { await addToCart(product._id, qty); toast.success('Added to cart! 🛒'); }
    catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    finally { setAddLoading(false); }
  };

  const handleWishlist = async () => {
    if (!user) return toast.error('Please login first');
    try {
      const { data } = await api.put(`/wishlist/${product._id}`);
      setWishlisted(data.wishlisted);
      toast.success(data.wishlisted ? 'Saved to wishlist ♥' : 'Removed from wishlist');
    } catch { toast.error('Error'); }
  };

  const handleReview = async () => {
    if (!reviewForm.comment) return toast.error('Please write a comment');
    setReviewLoading(true);
    try {
      await api.post('/reviews', { productId: product._id, ...reviewForm });
      const r = await api.get(`/reviews/${product._id}`);
      setReviews(r.data);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted!');
    } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    finally { setReviewLoading(false); }
  };

  const ratingDist = [5,4,3,2,1].map(r => ({ star: r, count: reviews.filter(rv => rv.rating === r).length }));

  return (
    <div style={{ paddingTop: 80, minHeight: '100vh' }}>
      <div style={s.page}>
        {/* Breadcrumb */}
        <div style={s.breadcrumb}>
          <Link to="/" style={s.breadLink}>Home</Link> / <Link to="/products" style={s.breadLink}>Products</Link> / <Link to={`/products?category=${product.category}`} style={s.breadLink}>{product.category}</Link> / <span style={{ color: 'var(--text-primary)' }}>{product.name}</span>
        </div>

        {/* Main */}
        <div style={s.main}>
          {/* Images */}
          <div style={s.imageSection}>
            <div style={s.mainImgWrap}>
              <img src={product.images[imgIdx]?.url || 'https://via.placeholder.com/500'} alt={product.name} style={s.mainImg} />
              {discount > 0 && <div style={s.discBadge}>-{discount}% OFF</div>}
            </div>
            <div style={s.thumbRow}>
              {product.images.map((img, i) => (
                <img key={i} src={img.url} alt="" onClick={() => setImgIdx(i)} style={{ ...s.thumb, border: i === imgIdx ? '2px solid var(--accent)' : '2px solid var(--border-subtle)' }} />
              ))}
            </div>
          </div>

          {/* Info */}
          <div style={s.infoSection}>
            {product.brand && <p style={s.brand}>{product.brand}</p>}
            <h1 style={s.productName}>{product.name}</h1>
            <div style={s.ratingRow}>
              <StarRating rating={product.rating} size={16} />
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{product.rating.toFixed(1)} ({product.numReviews} reviews)</span>
              {product.sold > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{product.sold}+ sold</span>}
            </div>

            {/* Price */}
            <div style={s.priceBlock}>
              <span style={s.price}>₹{finalPrice.toFixed(0)}</span>
              {product.comparePrice > product.price && <span style={s.comparePrice}>₹{product.comparePrice}</span>}
              {discount > 0 && <Badge color="error">{discount}% off</Badge>}
            </div>
            {savings > 0 && <p style={{ color: 'var(--success)', fontSize: '0.88rem', margin: '-0.5rem 0 0.5rem' }}>You save ₹{savings.toFixed(0)}</p>}

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {product.tags.map(t => <Badge key={t} color="neutral" size="sm">{t}</Badge>)}
              </div>
            )}

            {/* Stock */}
            <div style={s.stockRow}>
              {product.stock > 0 ? (
                <>
                  <span style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.9rem' }}>✓ In Stock</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>({product.stock} available)</span>
                  {product.stock <= 10 && <Badge color="warning">Only {product.stock} left!</Badge>}
                </>
              ) : <Badge color="error">Out of Stock</Badge>}
            </div>

            {/* Specs */}
            {product.specs?.length > 0 && (
              <div style={s.specsGrid}>
                {product.specs.map(sp => (
                  <div key={sp.key} style={s.specItem}><span style={s.specKey}>{sp.key}</span><span style={s.specVal}>{sp.value}</span></div>
                ))}
              </div>
            )}

            {/* Actions */}
            {product.stock > 0 && (
              <div style={s.actions}>
                <div style={s.qtyControl}>
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} style={s.qBtn}>−</button>
                  <span style={s.qtyVal}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={s.qBtn}>+</button>
                </div>
                <Button size="lg" loading={addLoading} onClick={handleAddToCart} style={{ flex: 1 }}>Add to Cart</Button>
                <button onClick={handleWishlist} style={{ ...s.wishBtn, color: wishlisted ? '#ef4444' : 'var(--text-muted)', borderColor: wishlisted ? '#ef4444' : 'var(--border-mid)', background: wishlisted ? 'rgba(239,68,68,0.08)' : 'var(--bg-elevated)' }}>{wishlisted ? '♥' : '♡'}</button>
              </div>
            )}

            {/* Seller */}
            {product.sellerStore && (
              <div style={s.sellerBox}>
                <span style={{ fontSize: '1.3rem' }}>🏪</span>
                <div>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0, fontSize: '0.9rem' }}>{product.sellerStore.storeName}</p>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <StarRating rating={product.sellerStore.rating || 0} size={11} />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{product.sellerStore.totalSales || 0} sales</span>
                  </div>
                </div>
              </div>
            )}

            {/* Delivery info */}
            <div style={s.deliveryInfo}>
              {[['🚚', product.freeShipping ? 'Free Delivery' : `Delivery in ${product.shippingDays || 5} days`, product.freeShipping ? 'On this order' : '₹49 shipping fee'], ['↩️', 'Easy Returns', '7-day return policy'], ['🔒', 'Secure Payment', '256-bit SSL encryption']].map(([icon, title, sub]) => (
                <div key={title} style={s.deliveryItem}>
                  <span style={{ fontSize: '1.2rem' }}>{icon}</span>
                  <div><p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0, fontSize: '0.85rem' }}>{title}</p><p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.75rem' }}>{sub}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs: Description / Reviews */}
        <div style={s.tabSection}>
          <div style={s.tabRow}>
            {['details', 'reviews'].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ ...s.tabBtn, borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', color: tab === t ? 'var(--accent)' : 'var(--text-muted)' }}>
                {t === 'details' ? 'Description & Specs' : `Reviews (${reviews.length})`}
              </button>
            ))}
          </div>

          {tab === 'details' && (
            <div style={s.tabContent} className="fade-in">
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '0.95rem' }}>{product.description}</p>
              {product.specs?.length > 0 && (
                <div style={{ marginTop: '1.5rem' }}>
                  <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>Specifications</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>{product.specs.map(sp => (
                      <tr key={sp.key} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.8rem 1rem', color: 'var(--text-muted)', fontSize: '0.88rem', width: '35%', background: 'var(--bg-elevated)' }}>{sp.key}</td>
                        <td style={{ padding: '0.8rem 1rem', color: 'var(--text-primary)', fontSize: '0.88rem' }}>{sp.value}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div style={s.tabContent} className="fade-in">
              {reviews.length > 0 && (
                <div style={s.reviewSummary}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontSize: '4rem', fontWeight: 800, color: 'var(--accent)', margin: 0 }}>{product.rating.toFixed(1)}</p>
                    <StarRating rating={product.rating} size={20} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.3rem' }}>{product.numReviews} reviews</p>
                  </div>
                  <div style={{ flex: 1 }}>
                    {ratingDist.map(({ star, count }) => (
                      <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.4rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', width: 30 }}>{star}★</span>
                        <div style={{ flex: 1, height: 6, background: 'var(--bg-elevated)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: 'var(--accent)', borderRadius: 3, width: reviews.length ? `${(count / reviews.length) * 100}%` : '0%', transition: 'width 0.5s' }} />
                        </div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', width: 20 }}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {reviews.map(r => (
                  <div key={r._id} style={s.reviewCard}>
                    <div style={s.reviewHeader}>
                      <div style={s.reviewAvatar}>{r.user?.name?.charAt(0).toUpperCase()}</div>
                      <div>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0, fontSize: '0.9rem' }}>{r.user?.name || r.name}</p>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <StarRating rating={r.rating} size={12} />
                          {r.verified && <Badge color="success" size="sm">Verified Purchase</Badge>}
                        </div>
                      </div>
                      <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.75rem' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    {r.title && <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem', margin: '0.5rem 0 0.2rem' }}>{r.title}</p>}
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>{r.comment}</p>
                  </div>
                ))}
              </div>

              {user && (
                <div style={s.reviewFormCard}>
                  <h3 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)', margin: '0 0 1.2rem' }}>Write a Review</h3>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your rating:</span>
                    {[1,2,3,4,5].map(s => (
                      <button key={s} onClick={() => setReviewForm(f => ({...f, rating: s}))} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: s <= reviewForm.rating ? 'var(--accent)' : 'var(--border-mid)', transition: 'color 0.15s' }}>★</button>
                    ))}
                  </div>
                  <input placeholder="Review title (optional)" value={reviewForm.title} onChange={e => setReviewForm(f => ({...f, title: e.target.value}))} style={{ marginBottom: '0.8rem' }} />
                  <textarea placeholder="Share your experience with this product..." value={reviewForm.comment} onChange={e => setReviewForm(f => ({...f, comment: e.target.value}))} style={{ minHeight: 100, resize: 'vertical', marginBottom: '1rem' }} />
                  <Button loading={reviewLoading} onClick={handleReview}>Submit Review</Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div style={{ marginTop: '3rem' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '1.5rem' }}>You Might Also Like</h2>
            <div className="product-grid">
              {recommendations.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '1.5rem 2rem 3rem' },
  breadcrumb: { display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '2rem', flexWrap: 'wrap' },
  breadLink: { color: 'var(--text-muted)', transition: 'color 0.15s' },
  main: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', marginBottom: '3rem' },
  imageSection: {},
  mainImgWrap: { position: 'relative', borderRadius: 'var(--radius-xl)', overflow: 'hidden', background: 'var(--bg-elevated)', aspectRatio: '1/1' },
  mainImg: { width: '100%', height: '100%', objectFit: 'cover' },
  discBadge: { position: 'absolute', top: 12, left: 12, background: 'var(--error)', color: '#fff', fontWeight: 800, fontSize: '0.85rem', padding: '4px 10px', borderRadius: 'var(--radius-sm)' },
  thumbRow: { display: 'flex', gap: '0.6rem', marginTop: '0.8rem', flexWrap: 'wrap' },
  thumb: { width: 72, height: 72, objectFit: 'cover', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'border-color 0.2s' },
  infoSection: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  brand: { color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 },
  productName: { fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: 'var(--text-primary)', lineHeight: 1.2, margin: 0 },
  ratingRow: { display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' },
  priceBlock: { display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' },
  price: { fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent)' },
  comparePrice: { color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '1.2rem' },
  stockRow: { display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' },
  specsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '1rem' },
  specItem: { display: 'flex', flexDirection: 'column', gap: '0.1rem' },
  specKey: { color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 },
  specVal: { color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 500 },
  actions: { display: 'flex', gap: '0.8rem', alignItems: 'center' },
  qtyControl: { display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '0.4rem 0.6rem' },
  qBtn: { background: 'transparent', color: 'var(--text-primary)', border: 'none', width: 28, height: 28, borderRadius: 6, fontSize: '1.1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  qtyVal: { color: 'var(--text-primary)', fontWeight: 700, minWidth: 28, textAlign: 'center' },
  wishBtn: { width: 48, height: 48, borderRadius: 'var(--radius-md)', border: '1px solid', cursor: 'pointer', fontSize: '1.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0 },
  sellerBox: { display: 'flex', alignItems: 'center', gap: '0.8rem', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '0.9rem 1.1rem' },
  deliveryInfo: { display: 'flex', flexDirection: 'column', gap: '0.6rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.2rem', border: '1px solid var(--border-subtle)' },
  deliveryItem: { display: 'flex', alignItems: 'center', gap: '0.8rem' },
  tabSection: { borderTop: '1px solid var(--border-subtle)', paddingTop: '2rem' },
  tabRow: { display: 'flex', gap: 0, borderBottom: '1px solid var(--border-subtle)', marginBottom: '2rem' },
  tabBtn: { background: 'transparent', color: 'var(--text-muted)', border: 'none', borderBottom: '2px solid transparent', padding: '0.8rem 1.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s' },
  tabContent: { minHeight: 200 },
  reviewSummary: { display: 'flex', gap: '3rem', alignItems: 'center', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', padding: '1.5rem 2rem', marginBottom: '1.5rem' },
  reviewCard: { background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.2rem' },
  reviewHeader: { display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.8rem' },
  reviewAvatar: { width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 },
  reviewFormCard: { background: 'var(--bg-elevated)', border: '1px solid var(--border-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' },
};
