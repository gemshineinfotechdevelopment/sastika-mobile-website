import { useNavigate } from 'react-router-dom';
import type { CSSProperties, ReactNode } from 'react';
import { C } from '../theme';
import Icon from '../components/Icon';

export function Btn({
  children,
  onClick,
  variant = 'primary',
  full,
  style,
  disabled,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: 'primary' | 'accent' | 'ghost' | 'light';
  full?: boolean;
  style?: CSSProperties;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  const v: Record<string, CSSProperties> = {
    primary: { background: C.primary, color: '#fff' },
    accent: { background: C.accent, color: C.primaryDark },
    ghost: { background: 'transparent', color: C.primary, border: `1.5px solid ${C.primary}` },
    light: { background: C.tint, color: C.primary },
  };
  return (
    <button
      type={type}
      className="tap"
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: '13px 18px',
        borderRadius: 14,
        fontWeight: 700,
        fontSize: 14,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        width: full ? '100%' : undefined,
        opacity: disabled ? 0.55 : 1,
        position: 'relative',
        overflow: 'hidden',
        ...v[variant],
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function SectionHead({
  title,
  sub,
  action,
  onAction,
  badge,
}: {
  title: string;
  sub?: string;
  action?: string;
  onAction?: () => void;
  badge?: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
      <div style={{ minWidth: 0 }}>
        {badge && (
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 1.2, color: C.primarySoft, textTransform: 'uppercase', marginBottom: 4 }}>
            {badge}
          </div>
        )}
        <h2 style={{ margin: 0, fontSize: 'clamp(18px, 2.3vw, 24px)', fontWeight: 800, letterSpacing: -0.4, color: C.text }}>{title}</h2>
        {sub && <p style={{ margin: '3px 0 0', fontSize: 12.5, color: C.muted }}>{sub}</p>}
      </div>
      {action && (
        <button
          onClick={onAction}
          className="tap"
          style={{
            color: C.primary,
            fontWeight: 800,
            fontSize: 12.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '7px 12px',
            borderRadius: 10,
            background: C.tint2,
            border: `1px solid ${C.border}`,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            minHeight: 36,
          }}
        >
          <span>{action}</span>
          <Icon name="right" size={14} />
        </button>
      )}
    </div>
  );
}

export function ProductGridSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="product-cards-grid dense">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            background: '#fff',
            borderRadius: 14,
            border: `1px solid ${C.border}`,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div className="skeleton-box" style={{ height: 156, width: '100%' }} />
          <div className="skeleton-box" style={{ height: 12, width: '40%' }} />
          <div className="skeleton-box" style={{ height: 16, width: '90%' }} />
          <div className="skeleton-box" style={{ height: 18, width: '55%' }} />
          <div className="skeleton-box" style={{ height: 38, width: '100%', marginTop: 4 }} />
        </div>
      ))}
    </div>
  );
}

export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px 8px' }}>
      <button
        className="tap"
        onClick={() => nav(-1)}
        style={{ width: 38, height: 38, borderRadius: 12, background: '#fff', border: `1px solid ${C.border}`, display: 'grid', placeItems: 'center' }}
        aria-label="Back"
      >
        <Icon name="left" size={18} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: -0.3 }}>{title}</h1>
        {sub && <div style={{ fontSize: 12, color: C.muted }}>{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export function Pill({ children, tone = 'tint' }: { children: ReactNode; tone?: 'tint' | 'accent' | 'success' | 'danger' | 'warn' | 'dark' }) {
  const t: Record<string, CSSProperties> = {
    tint: { background: C.tint, color: C.primary },
    accent: { background: C.accent, color: C.primaryDark },
    success: { background: C.successSoft, color: C.success },
    danger: { background: C.dangerSoft, color: C.danger },
    warn: { background: C.warnSoft, color: C.warn },
    dark: { background: C.primary, color: '#fff' },
  };
  return (
    <span style={{ ...t[tone], fontSize: 10.5, fontWeight: 800, padding: '4px 9px', borderRadius: 99, letterSpacing: 0.3, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

export const input: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '13px 14px',
  borderRadius: 12,
  border: `1.5px solid ${C.border}`,
  background: '#fff',
  fontSize: 14,
  outline: 'none',
};

export function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 6 }}>
        {label} {required && <span style={{ color: C.danger, fontWeight: 800 }}>*</span>}
      </div>
      {children}
    </label>
  );
}

export function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 1 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" size={size} color={C.accentDark} fill={n <= Math.round(value) ? C.accent : 'none'} stroke={1.5} />
      ))}
    </span>
  );
}
