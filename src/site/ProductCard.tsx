import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import type { Product } from '../types';
import { C, discount, money } from '../theme';
import { useStore } from '../store';
import Icon from '../components/Icon';
import ProductArt from '../components/ProductArt';
import { Tilt3DCard } from '../components/anim';
import { useFlyToCart } from '../components/FlyToCart';

export default function ProductCard({ p, width, compact }: { p: Product; width?: number; compact?: boolean }) {
  const nav = useNavigate();
  const { addToCart, wishlist, toggleWish } = useStore();
  const { triggerFlyToCart } = useFlyToCart();
  const prefersReduced = useReducedMotion();
  const artRef = useRef<HTMLDivElement>(null);
  const [added, setAdded] = useState(false);
  const [beat, setBeat] = useState(false);
  const wished = wishlist.includes(p.id);
  const off = discount(p.price, p.mrp);
  const emiAmount = Number(p.emi) || 0;

  const add = () => {
    const ok = addToCart(p.id);
    if (ok) {
      triggerFlyToCart({
        sourceEl: artRef.current,
        image: p.image,
        color: p.color,
        name: p.name,
      });
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1400);
    }
  };

  return (
    <Tilt3DCard maxTilt={5} style={{ width: width || '100%', height: '100%', minWidth: 0, flexShrink: 0, display: 'flex' }}>
      <div
        className="lift product-card-item"
        style={{
          width: '100%',
          minWidth: 0,
          height: '100%',
          boxSizing: 'border-box',
          background: '#ffffff',
          borderRadius: 14,
          border: `1px solid ${C.border}`,
          padding: compact ? 10 : 12,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        {/* Discount Badge with subtle sheen */}
        {off > 0 && (
          <span
            className="discount-badge-gleam"
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              background: C.accent,
              color: C.primaryDark,
              fontSize: 10,
              fontWeight: 900,
              padding: '3px 8px',
              borderRadius: 6,
              zIndex: 2,
              letterSpacing: 0.2,
            }}
          >
            {off}% OFF
          </span>
        )}

        {/* Wishlist Heart Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          animate={beat && !prefersReduced ? { scale: [1, 1.38, 1] } : { scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={(e) => {
            e.stopPropagation();
            toggleWish(p.id);
            setBeat(true);
            window.setTimeout(() => setBeat(false), 400);
          }}
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 34,
            height: 34,
            borderRadius: 99,
            background: 'rgba(255,255,255,0.92)',
            border: `1px solid ${C.border}`,
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            zIndex: 2,
          }}
        >
          <Icon name="heart" size={16} color={wished ? C.danger : C.muted} fill={wished ? C.danger : 'none'} />
        </motion.button>

        {/* Card Body -> Navigates to Product Detail */}
        <div onClick={() => nav(`/product/${p.id}`)} style={{ cursor: 'pointer', flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div
            ref={artRef}
            className="product-card-art"
            style={{
              height: compact ? 128 : 168,
              borderRadius: 10,
              background: '#f7faf9',
              border: '1px solid #edf3f1',
              display: 'grid',
              placeItems: 'center',
              overflow: 'hidden',
              flexShrink: 0,
              padding: 8,
            }}
          >
            <ProductArt category={p.category} color={p.color || C.primarySoft} size={compact ? 104 : 134} image={p.image} alt={p.name} />
          </div>

          {/* Brand + Rating */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 10 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                color: C.muted,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {p.brand}
            </span>
            {p.rating > 0 && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: '#065f46',
                  background: '#ecfdf5',
                  padding: '2px 6px',
                  borderRadius: 6,
                  flexShrink: 0,
                }}
              >
                <span>★</span>
                <span>{p.rating}</span>
              </span>
            )}
          </div>

          {/* Product Title */}
          <div
            style={{
              fontSize: compact ? 12.5 : 13.5,
              fontWeight: 700,
              lineHeight: 1.32,
              minHeight: 35,
              maxHeight: 36,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              marginTop: 4,
              color: C.text,
            }}
          >
            {p.name}
          </div>

          {/* Price Row */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            <span style={{ fontSize: compact ? 15.5 : 17, fontWeight: 900, color: C.text, letterSpacing: -0.3 }}>
              {money(p.price)}
            </span>
            {p.mrp > p.price && (
              <span style={{ fontSize: 11.5, color: C.muted, textDecoration: 'line-through' }}>
                {money(p.mrp)}
              </span>
            )}
            {off > 0 && (
              <span style={{ fontSize: 11, fontWeight: 800, color: C.success }}>
                ({off}% off)
              </span>
            )}
          </div>

          {/* Conditional EMI Pill */}
          {emiAmount > 0 ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10.5,
                fontWeight: 700,
                color: '#047857',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                padding: '2px 7px',
                borderRadius: 6,
                marginTop: 5,
                width: 'fit-content',
              }}
            >
              <span>💳</span>
              <span>EMI {money(emiAmount)}/mo</span>
            </div>
          ) : (
            <div style={{ minHeight: 22 }} />
          )}

          {/* Optional Color Swatches */}
          {p.colors && p.colors.length > 1 && (
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 6 }}>
              {p.colors.map((c, idx) => (
                <span
                  key={idx}
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 99,
                    background: c,
                    border: '1px solid rgba(0,0,0,0.2)',
                    display: 'inline-block',
                  }}
                />
              ))}
              <span style={{ fontSize: 10, color: C.muted, marginLeft: 2 }}>{p.colors.length} shades</span>
            </div>
          )}

          {/* Stock Indicator */}
          <div style={{ minHeight: 18, display: 'flex', alignItems: 'center', marginTop: 'auto', paddingTop: 8, marginBottom: 10 }}>
            {p.stock <= p.reorderAt && p.stock > 0 && (
              <span style={{ fontSize: 10.5, color: C.danger, fontWeight: 700 }}>Only {p.stock} left in stock</span>
            )}
            {p.stock === 0 && <span style={{ fontSize: 10.5, color: C.danger, fontWeight: 700 }}>Out of stock</span>}
            {p.stock > p.reorderAt && <span style={{ fontSize: 10.5, color: C.success, fontWeight: 700 }}>✓ Ready for dispatch</span>}
          </div>
        </div>

        {/* Add to Cart Button */}
        <motion.button
          type="button"
          whileTap={p.stock === 0 ? undefined : { scale: 0.96 }}
          disabled={p.stock === 0}
          onClick={add}
          style={{
            width: '100%',
            minHeight: 40,
            padding: '9px 10px',
            borderRadius: 10,
            background: added ? C.success : p.stock === 0 ? '#cbd5e1' : C.primary,
            color: '#fff',
            fontWeight: 800,
            fontSize: 12.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            transition: 'background .22s ease',
            cursor: p.stock === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          <Icon name={added ? 'check' : 'cart'} size={15} />
          <span>{p.stock === 0 ? 'Out of Stock' : added ? 'Added to Cart' : 'Add to Cart'}</span>
        </motion.button>
      </div>
    </Tilt3DCard>
  );
}
