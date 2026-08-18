import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ size = 'md' }) {
  const { theme, toggleTheme, isDark } = useTheme();
  const dim = size === 'sm' ? 34 : 40;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      style={{
        position: 'relative',
        width: dim,
        height: dim,
        borderRadius: '50%',
        border: '1px solid var(--border-mid)',
        background: isDark
          ? 'linear-gradient(135deg, rgba(59,130,246,0.14), rgba(139,92,246,0.14))'
          : 'linear-gradient(135deg, rgba(37,99,235,0.08), rgba(251,146,60,0.1))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'all 0.35s var(--ease)',
        flexShrink: 0,
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-glow)'; e.currentTarget.style.borderColor = 'var(--border-bright)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--border-mid)'; }}
    >
      <span
        key={theme}
        style={{
          fontSize: dim * 0.46,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'sunRotate 0.5s var(--ease-spring)',
          filter: isDark ? 'drop-shadow(0 0 6px var(--cyan-glow))' : 'drop-shadow(0 0 4px var(--orange-glow))',
        }}
      >
        {isDark ? '🌙' : '☀️'}
      </span>
    </button>
  );
}
