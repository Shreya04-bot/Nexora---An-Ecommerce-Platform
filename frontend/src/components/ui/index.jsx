import React from 'react';

// ── Button ──────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, disabled, fullWidth, style, onClick, type = 'button' }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
    fontFamily: 'var(--font-body)', fontWeight: 600, borderRadius: 'var(--radius-md)',
    transition: 'all 0.2s var(--ease)', cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1, border: 'none', whiteSpace: 'nowrap',
    width: fullWidth ? '100%' : 'auto',
  };
  const sizes = {
    sm: { padding: '0.4rem 0.9rem', fontSize: '0.8rem' },
    md: { padding: '0.65rem 1.4rem', fontSize: '0.9rem' },
    lg: { padding: '0.85rem 2rem', fontSize: '1rem' },
    xl: { padding: '1rem 2.5rem', fontSize: '1.05rem' },
  };
  const variants = {
    primary:  { background: 'var(--gradient-primary)', color: '#fff', boxShadow: 'var(--shadow-glow)' },
    secondary:{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border-mid)' },
    ghost:    { background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' },
    danger:   { background: 'var(--error)', color: '#fff' },
    success:  { background: 'var(--success)', color: '#fff' },
    violet:   { background: 'var(--gradient-secondary)', color: '#fff', boxShadow: 'var(--shadow-glow-violet)' },
  };
  const [hovered, setHovered] = React.useState(false);
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...base, ...sizes[size], ...variants[variant],
        transform: hovered && !disabled && !loading ? 'translateY(-1px)' : 'none',
        filter: hovered && !disabled && !loading ? 'brightness(1.08)' : 'none',
        ...style,
      }}
    >
      {loading ? <Spinner size={14} color={variant === 'secondary' || variant === 'ghost' ? 'var(--accent)' : '#fff'} /> : null}
      {children}
    </button>
  );
}

// ── Spinner ──────────────────────────────────────────────────────
export function Spinner({ size = 20, color = 'var(--accent)' }) {
  return (
    <div style={{ width: size, height: size, border: `2px solid rgba(255,255,255,0.1)`, borderTopColor: color, borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
  );
}

// ── Badge ────────────────────────────────────────────────────────
export function Badge({ children, color = 'accent', size = 'sm' }) {
  const colors = {
    accent:  { bg: 'var(--accent-subtle)', color: 'var(--accent)', border: 'var(--accent-glow)' },
    success: { bg: 'rgba(16,185,129,0.1)', color: 'var(--success)', border: 'rgba(16,185,129,0.3)' },
    error:   { bg: 'rgba(239,68,68,0.1)',  color: 'var(--error)',   border: 'rgba(239,68,68,0.3)' },
    warning: { bg: 'rgba(245,158,11,0.1)', color: 'var(--warning)', border: 'rgba(245,158,11,0.3)' },
    violet:  { bg: 'rgba(139,92,246,0.1)', color: 'var(--violet)',  border: 'rgba(139,92,246,0.3)' },
    neutral: { bg: 'var(--bg-elevated)',   color: 'var(--text-secondary)', border: 'var(--border-mid)' },
  };
  const c = colors[color] || colors.neutral;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', padding: size === 'sm' ? '0.2rem 0.6rem' : '0.35rem 0.8rem', fontSize: size === 'sm' ? '0.72rem' : '0.82rem', fontWeight: 600, borderRadius: 'var(--radius-full)', background: c.bg, color: c.color, border: `1px solid ${c.border}`, letterSpacing: '0.02em' }}>
      {children}
    </span>
  );
}

// ── Card ─────────────────────────────────────────────────────────
export function Card({ children, style, glass, onClick, hover = true }) {
  const [hovered, setHovered] = React.useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: glass ? 'var(--glass-bg)' : 'var(--bg-card)',
        backdropFilter: glass ? 'blur(20px)' : 'none',
        border: `1px solid ${hovered && hover ? 'var(--accent-glow)' : 'var(--border-subtle)'}`,
        borderRadius: 'var(--radius-lg)',
        transition: 'all 0.25s var(--ease)',
        transform: hovered && hover && onClick ? 'translateY(-2px)' : 'none',
        boxShadow: hovered && hover ? 'var(--shadow-glow)' : 'var(--shadow-sm)',
        cursor: onClick ? 'pointer' : 'default',
        overflow: 'hidden',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────
export function Input({ label, error, type, ...props }) {
  const [show, setShow] = React.useState(false);
  const isPassword = type === 'password';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {label && <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>}
      {isPassword ? (
        <div style={{ position: 'relative' }}>
          <input type={show ? 'text' : 'password'} style={{ paddingRight: '2.6rem' }} {...props} />
          <button
            type="button"
            onClick={() => setShow(v => !v)}
            aria-label={show ? 'Hide password' : 'Show password'}
            style={{ position: 'absolute', right: '0.7rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.95rem', cursor: 'pointer', padding: '0.2rem' }}
          >
            {show ? '🙈' : '👁️'}
          </button>
        </div>
      ) : (
        <input type={type} {...props} />
      )}
      {error && <span style={{ fontSize: '0.78rem', color: 'var(--error)' }}>{error}</span>}
    </div>
  );
}

// ── StarRating ────────────────────────────────────────────────────
export function StarRating({ rating, size = 14 }) {
  return (
    <span style={{ display: 'inline-flex', gap: '2px' }}>
      {[1,2,3,4,5].map(s => (
        <span key={s} style={{ fontSize: size, color: s <= Math.round(rating) ? 'var(--accent)' : 'var(--border-mid)' }}>★</span>
      ))}
    </span>
  );
}

// ── Empty State ───────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ fontSize: '4rem' }}>{icon}</div>
      <h3 style={{ color: 'var(--text-primary)', fontSize: '1.3rem' }}>{title}</h3>
      {description && <p style={{ color: 'var(--text-muted)', maxWidth: '340px' }}>{description}</p>}
      {action}
    </div>
  );
}

// ── Section Header ─────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action, accent }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
      <div>
        {accent && <p style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.3rem' }}>{accent}</p>}
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: 'var(--text-primary)', lineHeight: 1.2 }}>{title}</h2>
        {subtitle && <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem', fontSize: '0.9rem' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
