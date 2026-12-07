import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { C, discount, money } from '../theme';
import { useStore } from '../store';
import Icon from '../components/Icon';
import ProductArt from '../components/ProductArt';
import { useCanTilt } from '../components/anim';
import { useFlyToCart } from '../components/FlyToCart';
import { Btn, Pill, SectionHead, Stars, input } from './ui';
import ProductCard from './ProductCard';
import { getCategoryLabel, isAccessory, isAppliance, isIPhone } from '../categoryUtils';

export default function ProductDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { getProduct, products, addToCart, wishlist, toggleWish, recordView } = useStore();
  const p = getProduct(id ?? '');
  const [color, setColor] = useState<string | null>(null);
  const [storage, setStorage] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'specs' | 'overview' | 'reviews'>('specs');
  const [pin, setPin] = useState('');
  const [pinResult, setPinResult] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const { triggerFlyToCart } = useFlyToCart();
  const canZoomHover = useCanTilt();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setActiveImgIdx(0);
    setSlideDir(1);
    setZoomed(false);
    setColor(null);
    setStorage(0);
    setQty(1);
    if (p?.id) {
      recordView(p.id);
    }
  }, [p?.id, recordView]);

  if (!p) {
    return (
      <div style={{ padding: '70px 20px', textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
        <div style={{ width: 72, height: 72, borderRadius: 99, background: C.tint, display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
          <Icon name="search" size={30} color={C.primary} />
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 900 }}>Product not found</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13.5, color: C.muted }}>This model may have been updated or removed from stock.</p>
        <Btn onClick={() => nav('/mobiles')}>Browse All Mobiles</Btn>
      </div>
    );
  }

  const art = color ?? p.color ?? C.primarySoft;
  const off = discount(p.price, p.mrp);
  const savings = p.mrp > p.price ? p.mrp - p.price : 0;
  const hasEmi = Boolean(p.emi && Number(p.emi) > 0);
  const emi = Number(p.emi) || 0;
  const similar = products.filter((x) => x.id !== p.id && (x.category === p.category || x.brand.toLowerCase() === p.brand.toLowerCase())).slice(0, 5);
  const wished = wishlist.includes(p.id);
  const colors = p.colors && p.colors.length > 0 ? p.colors : p.color ? [p.color] : [];

  const rating = p.rating ?? 4.8;
  const reviews = p.reviews ?? 148;
  const reorderAt = p.reorderAt ?? 2;
  const specs =
    p.specs && p.specs.length > 0
      ? p.specs
      : [
          '100% Original factory sealed pack with all inbox accessories',
          'Official GST Tax Invoice from Sastikaa Mobiles Sivakasi',
          'Same-day doorstep express delivery in Sivakasi & Sithurajapuram',
        ];

  const LOCAL_PINCODES = ['626123', '626124', '626189', '626130'];

  const galleryImages = (p.images && p.images.length > 0 ? p.images : [p.image]).filter((img): img is string => Boolean(img && img.trim()));
  const imageList = galleryImages.length > 0 ? galleryImages : [p.image || ''];
  const safeIdx = Math.min(activeImgIdx, Math.max(0, imageList.length - 1));
  const currentImg = imageList[safeIdx] || p.image;

  const nextImg = () => {
    setSlideDir(1);
    setActiveImgIdx((prev) => (prev + 1) % imageList.length);
  };
  const prevImg = () => {
    setSlideDir(-1);
    setActiveImgIdx((prev) => (prev - 1 + imageList.length) % imageList.length);
  };
  const selectImg = (idx: number) => {
    setSlideDir(idx >= activeImgIdx ? 1 : -1);
    setActiveImgIdx(idx);
  };

  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (deltaX > 40) prevImg();
    else if (deltaX < -40) nextImg();
    setTouchStartX(null);
  };

  const checkPin = () => {
    const clean = pin.trim();
    if (!/^\d{6}$/.test(clean)) {
      setPinResult('Enter a valid 6-digit pincode');
      return;
    }
    if (LOCAL_PINCODES.includes(clean)) {
      setPinResult('Same-day / next-day Sivakasi delivery & COD available!');
    } else {
      setPinResult('Standard insured delivery within 3–5 working days across Tamil Nadu.');
    }
  };

  const add = () => {
    const ok = addToCart(p.id, qty);
    if (ok) {
      triggerFlyToCart({
        sourceEl: galleryRef.current,
        image: currentImg,
        color: art,
        name: p.name,
      });
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1500);
    }
  };

  const buyNow = () => {
    const ok = addToCart(p.id, qty);
    if (ok) nav('/cart');
  };

  const catRoute = isAppliance(p.category)
    ? '/appliances'
    : isAccessory(p.category)
    ? '/accessories'
    : isIPhone(p.category, p.brand)
    ? '/mobiles?type=iphones'
    : '/mobiles';

  const warrantyMonths = Number(p.warrantyMonths) || 0;
  const returnDays = Number(p.returnDays) || 0;
  const trustPillars = [
    ...(warrantyMonths > 0 ? [{ i: 'shield' as const, t: `${warrantyMonths}-Month Warranty` }] : []),
    ...(returnDays > 0 ? [{ i: 'refresh' as const, t: `${returnDays}-Day Return` }] : []),
    { i: 'award' as const, t: '100% Genuine' },
  ];

  return (
    <div className="site-page-container" style={{ maxWidth: 1360, margin: '0 auto' }}>
      {/* Breadcrumbs + Top Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.muted, flexWrap: 'wrap' }}>
          <button onClick={() => nav('/')} style={{ fontWeight: 700, color: C.primary }}>Home</button>
          <span>/</span>
          <button onClick={() => nav(catRoute)} style={{ fontWeight: 700, color: C.primary }}>{getCategoryLabel(p.category, p.brand)}</button>
          <span>/</span>
          <span style={{ color: C.text, fontWeight: 600, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
        </div>

        <button
          className="tap"
          onClick={() => toggleWish(p.id)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 14px',
            borderRadius: 10,
            background: '#fff',
            border: `1px solid ${C.border}`,
            fontSize: 12.5,
            fontWeight: 700,
            minHeight: 40,
          }}
        >
          <Icon name="heart" size={16} color={wished ? C.danger : C.muted} fill={wished ? C.danger : 'none'} />
          <span>{wished ? 'Saved' : 'Wishlist'}</span>
        </button>
      </div>

      {/* Main 2-Column Product Showcase */}
      <div className="product-detail-grid">
        {/* Left Column: Image Gallery + Trust Pillars */}
        <div className="pdp-gallery-col" style={{ minWidth: 0 }}>
          <div
            ref={galleryRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onMouseEnter={() => {
              if (canZoomHover && currentImg) setZoomed(true);
            }}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={(e) => {
              if (!zoomed || !canZoomHover) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
              const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
              setZoomOrigin({ x, y });
            }}
            style={{
              height: 'clamp(290px, 42vw, 440px)',
              borderRadius: 18,
              background: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              position: 'relative',
              overflow: 'hidden',
              border: `1px solid ${C.border}`,
              boxShadow: '0 4px 18px rgba(11,74,67,0.06)',
              userSelect: 'none',
              padding: '44px 20px 20px',
              boxSizing: 'border-box',
              cursor: canZoomHover && currentImg ? (zoomed ? 'zoom-out' : 'zoom-in') : 'default',
            }}
          >
            <AnimatePresence mode="wait" custom={slideDir}>
              <motion.div
                key={`${art}-${currentImg}-${safeIdx}`}
                initial={prefersReduced ? false : { opacity: 0, x: slideDir * 24, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, x: -slideDir * 24, scale: 0.97 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: zoomed && canZoomHover ? 'scale(1.75)' : 'scale(1)',
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transition: zoomed ? 'transform .12s ease-out' : 'transform .28s ease-out',
                }}
              >
                <ProductArt
                  category={p.category}
                  color={art}
                  size={280}
                  style={{ width: '100%', maxWidth: 280, height: '100%', maxHeight: '100%' }}
                  image={currentImg}
                  alt={p.name}
                />
              </motion.div>
            </AnimatePresence>

            {canZoomHover && currentImg && !zoomed && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 12,
                  left: 14,
                  background: 'rgba(15,23,42,0.06)',
                  color: C.muted,
                  padding: '4px 10px',
                  borderRadius: 99,
                  fontSize: 10.5,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  pointerEvents: 'none',
                }}
              >
                <Icon name="search" size={11} /> Hover to zoom
              </div>
            )}

            {/* Top Left Badges */}
            <div style={{ position: 'absolute', top: 14, left: 14, display: 'flex', gap: 6, zIndex: 4 }}>
              {off > 0 && <Pill tone="accent">{off}% OFF</Pill>}
              <Pill tone="dark">BRAND ORIGINAL</Pill>
            </div>

            {imageList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevImg}
                  aria-label="Previous image"
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 40,
                    height: 40,
                    borderRadius: 99,
                    background: '#fff',
                    border: `1px solid ${C.border}`,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                    display: 'grid',
                    placeItems: 'center',
                    zIndex: 6,
                    color: C.primary,
                  }}
                >
                  <Icon name="left" size={18} />
                </button>
                <button
                  type="button"
                  onClick={nextImg}
                  aria-label="Next image"
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 40,
                    height: 40,
                    borderRadius: 99,
                    background: '#fff',
                    border: `1px solid ${C.border}`,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                    display: 'grid',
                    placeItems: 'center',
                    zIndex: 6,
                    color: C.primary,
                  }}
                >
                  <Icon name="right" size={18} />
                </button>
                <div
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    background: 'rgba(15,23,42,0.78)',
                    color: '#fff',
                    padding: '4px 10px',
                    borderRadius: 99,
                    fontSize: 11,
                    fontWeight: 800,
                    zIndex: 4,
                  }}
                >
                  {safeIdx + 1} / {imageList.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {imageList.length > 1 && (
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
              {imageList.map((imgUrl, idx) => {
                const isActive = safeIdx === idx;
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => selectImg(idx)}
                    style={{
                      position: 'relative',
                      width: 60,
                      height: 60,
                      borderRadius: 10,
                      background: '#fff',
                      border: `1px solid ${C.border}`,
                      padding: 4,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="pdp-thumb-ring"
                        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                        style={{
                          position: 'absolute',
                          inset: -2,
                          borderRadius: 11,
                          border: `2.5px solid ${C.primary}`,
                          pointerEvents: 'none',
                        }}
                      />
                    )}
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </motion.button>
                );
              })}
            </div>
          )}

          {/* Dynamic Trust Pillars (Warranty & Return shown only when configured in Admin) */}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${trustPillars.length}, minmax(0, 1fr))`, gap: 8, marginTop: 12, alignItems: 'stretch' }}>
            {trustPillars.map((b) => (
              <div
                key={b.t}
                style={{
                  textAlign: 'center',
                  padding: '10px 6px',
                  borderRadius: 12,
                  background: '#fff',
                  border: `1px solid ${C.border}`,
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: C.primary,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 0,
                  lineHeight: 1.3,
                }}
              >
                <Icon name={b.i} size={18} style={{ marginBottom: 4, display: 'block', flexShrink: 0 }} />
                <span>{b.t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Title, Pricing, Variants, Quantity, Pincode, Buying Actions */}
        <div style={{ background: '#fff', borderRadius: 18, border: `1px solid ${C.border}`, padding: 'clamp(16px, 3vw, 28px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11.5, fontWeight: 800, color: C.primarySoft, letterSpacing: 1.2, textTransform: 'uppercase' }}>
              {p.brand} • {getCategoryLabel(p.category, p.brand)}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.muted, fontFamily: 'monospace' }}>SKU: {p.sku}</span>
          </div>

          <h1 style={{ margin: '8px 0 10px', fontSize: 'clamp(22px, 2.8vw, 30px)', lineHeight: 1.22, fontWeight: 900, letterSpacing: -0.5, color: C.text }}>
            {p.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: C.muted }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: '#ecfdf5', color: '#065f46', padding: '3px 9px', borderRadius: 8, fontWeight: 800 }}>
              <Stars value={rating} size={13} />
              <span>{rating}</span>
            </span>
            <span>{reviews.toLocaleString('en-IN')} verified ratings</span>
          </div>

          {/* Pricing Box */}
          <div style={{ marginTop: 16, padding: '16px', borderRadius: 14, background: C.tint2, border: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 'clamp(28px, 3.4vw, 36px)', fontWeight: 900, color: C.text, letterSpacing: -0.8 }}>{money(p.price)}</span>
              {p.mrp > p.price && <span style={{ fontSize: 16, color: C.muted, textDecoration: 'line-through' }}>{money(p.mrp)}</span>}
              {off > 0 && (
                <span style={{ fontSize: 13, fontWeight: 800, color: C.success, background: C.successSoft, padding: '3px 9px', borderRadius: 6 }}>
                  {off}% OFF • Save {money(savings)}
                </span>
              )}
            </div>
            <div style={{ fontSize: 11.5, color: C.muted, marginTop: 4 }}>Inclusive of all taxes &amp; official GST invoice</div>

            {hasEmi && (
              <div
                style={{
                  marginTop: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 12px',
                  borderRadius: 8,
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  color: '#047857',
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                <span>💳</span>
                <span>
                  No-Cost EMI: <b style={{ color: '#064e3b', fontWeight: 800 }}>{money(emi)}/month</b>
                </span>
              </div>
            )}
          </div>

          {/* Availability */}
          <div style={{ marginTop: 14, fontSize: 13, fontWeight: 700, color: p.stock > 0 ? C.success : C.danger, display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ width: 8, height: 8, borderRadius: 9, background: 'currentColor' }} />
            {p.stock === 0
              ? 'Currently Out of Stock'
              : p.stock > reorderAt
              ? `In Stock (${p.stock} units available · ready for dispatch)`
              : `Hurry, only ${p.stock} units left in stock!`}
          </div>

          {/* Conditional Color & Storage Variant Choosers */}
          {(colors.length > 0 || (p.storage && p.storage.length > 0)) && (
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid ${C.tint2}` }}>
              {colors.length > 0 && (
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8 }}>Select Finish Colour</div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {colors.map((c) => {
                      const active = art === c;
                      return (
                        <motion.button
                          key={c}
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          aria-label={`Colour ${c}`}
                          onClick={() => setColor(c)}
                          style={{
                            position: 'relative',
                            width: 38,
                            height: 38,
                            borderRadius: 99,
                            background: c,
                            border: '3px solid #fff',
                            boxShadow: `0 0 0 1px ${C.border}`,
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId="pdp-color-ring"
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              style={{
                                position: 'absolute',
                                inset: -5,
                                borderRadius: 99,
                                border: `2.5px solid ${C.primary}`,
                                pointerEvents: 'none',
                              }}
                            />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {p.storage && p.storage.length > 0 && (
                <div style={{ marginTop: colors.length > 0 ? 16 : 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8 }}>Storage Variant</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {p.storage.map((s, i) => (
                      <button
                        key={s}
                        type="button"
                        className="tap"
                        onClick={() => setStorage(i)}
                        style={{
                          padding: '9px 16px',
                          borderRadius: 10,
                          fontWeight: 700,
                          fontSize: 13,
                          background: storage === i ? C.primary : '#fff',
                          color: storage === i ? '#fff' : C.text,
                          border: `1.5px solid ${storage === i ? C.primary : C.border}`,
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity Selector */}
          {p.stock > 0 && (
            <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: C.text }}>Quantity:</span>
              <div style={{ display: 'inline-flex', alignItems: 'center', background: C.tint2, borderRadius: 10, border: `1px solid ${C.border}`, padding: 2 }}>
                <button
                  type="button"
                  className="tap"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  aria-label="Decrease quantity"
                  style={{ width: 38, height: 38, display: 'grid', placeItems: 'center' }}
                >
                  <Icon name="minus" size={15} />
                </button>
                <motion.span key={qty} initial={prefersReduced ? false : { scale: 0.78 }} animate={{ scale: 1 }} style={{ minWidth: 34, textAlign: 'center', fontWeight: 800, fontSize: 14 }}>
                  {qty}
                </motion.span>
                <button
                  type="button"
                  className="tap"
                  onClick={() => setQty((n) => Math.min(Math.max(1, p.stock), n + 1))}
                  aria-label="Increase quantity"
                  style={{ width: 38, height: 38, display: 'grid', placeItems: 'center' }}
                >
                  <Icon name="plus" size={15} />
                </button>
              </div>
              <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>
                Subtotal:{' '}
                <motion.b key={p.price * qty} initial={prefersReduced ? false : { opacity: 0.5, y: -3 }} animate={{ opacity: 1, y: 0 }} style={{ color: C.text, display: 'inline-block' }}>
                  {money(p.price * qty)}
                </motion.b>
              </span>
            </div>
          )}

          {/* Desktop Action Buttons */}
          <div className="mobile-hide" style={{ display: 'flex', gap: 12, marginTop: 22 }}>
            <Btn
              variant="light"
              disabled={p.stock === 0}
              onClick={add}
              style={{
                flex: 1,
                minHeight: 48,
                fontSize: 14,
                fontWeight: 800,
                borderRadius: 12,
                background: added ? C.successSoft : C.tint,
                color: added ? C.success : C.primary,
                border: `1.5px solid ${added ? C.success : C.border}`,
              }}
            >
              <Icon name={added ? 'check' : 'cart'} size={18} />
              <span>{added ? 'Added to Cart!' : 'Add to Cart'}</span>
            </Btn>
            <Btn
              disabled={p.stock === 0}
              onClick={buyNow}
              style={{ flex: 1, minHeight: 48, fontSize: 14.5, fontWeight: 800, borderRadius: 12 }}
            >
              <span>Buy Now Express</span>
              <Icon name="right" size={16} />
            </Btn>
          </div>

          {/* Pincode Delivery Checker */}
          <div style={{ marginTop: 20, padding: '14px 16px', borderRadius: 12, background: '#f8fbfa', border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
              <Icon name="truck" size={16} color={C.primary} /> Check Delivery to Your Pincode
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={pin}
                maxLength={6}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (pinResult) setPinResult(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') checkPin();
                }}
                placeholder="Enter 6-digit Pincode (e.g. 626189)"
                inputMode="numeric"
                style={{ ...input, padding: '10px 12px', fontSize: 13 }}
              />
              <Btn onClick={checkPin} variant="light" style={{ padding: '0 20px', fontSize: 13, minHeight: 42 }}>
                Check
              </Btn>
            </div>
            {pinResult && (
              <div
                style={{
                  marginTop: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: pinResult.startsWith('Enter') ? C.danger : C.success,
                }}
              >
                <Icon name={pinResult.startsWith('Enter') ? 'alert' : 'check'} size={14} />
                <span>{pinResult}</span>
              </div>
            )}
          </div>

          {/* Key Highlights Preview */}
          {specs.length > 0 && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px solid ${C.tint2}` }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 10, color: C.text }}>KEY HIGHLIGHTS</div>
              <div style={{ display: 'grid', gap: 7 }}>
                {specs.slice(0, 4).map((s) => (
                  <div key={s} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12.5, color: C.text }}>
                    <Icon name="check" size={15} color={C.success} stroke={3} style={{ marginTop: 2 }} />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Tabs: Specifications, Overview, Reviews */}
      <div style={{ marginTop: 36 }}>
        <div style={{ display: 'flex', gap: 8, borderBottom: `1.5px solid ${C.border}`, paddingBottom: 8, overflowX: 'auto' }}>
          {(['specs', 'overview', 'reviews'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                fontWeight: 800,
                fontSize: 13,
                background: tab === t ? C.primary : 'transparent',
                color: tab === t ? '#fff' : C.muted,
                whiteSpace: 'nowrap',
                minHeight: 42,
              }}
            >
              {t === 'specs' ? 'Specifications' : t === 'overview' ? 'Product Overview' : 'Customer Reviews'}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 14, background: '#fff', borderRadius: 16, border: `1px solid ${C.border}`, padding: 'clamp(16px, 3vw, 26px)' }}>
          {tab === 'specs' &&
            specs.map((s, i) => (
              <div
                key={s}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '11px 0',
                  borderBottom: i < specs.length - 1 ? `1px solid ${C.tint2}` : 'none',
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                <Icon name="check" size={17} color={C.success} stroke={3} />
                <span>{s}</span>
              </div>
            ))}
          {tab === 'overview' && (
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: C.text }}>
              {p.description || `${p.name} with original sealed box and official GST invoice from Sastikaa Mobiles Sivakasi.`}
            </p>
          )}
          {tab === 'reviews' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 42, fontWeight: 900, color: C.primary }}>{rating}</div>
                <Stars value={rating} size={15} />
                <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{reviews.toLocaleString('en-IN')} reviews</div>
              </div>
              <div style={{ flex: 1, minWidth: 220, maxWidth: 420 }}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginBottom: 5 }}>
                    <span>{n}★</span>
                    <div style={{ flex: 1, height: 7, background: C.tint, borderRadius: 9, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${[72, 18, 6, 2, 2][5 - n]}%`, background: C.accent, borderRadius: 9 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similar.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <SectionHead badge="YOU MAY ALSO LIKE" title="Similar Products" />
          <div className="mobile-carousel-strip dense">
            {similar.map((s) => (
              <div key={s.id} style={{ display: 'flex', height: '100%' }}>
                <ProductCard p={s} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Purchase Action Bar (<1024px) */}
      <div
        className="pdp-mobile-sticky-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 92,
          background: '#ffffff',
          borderTop: `1px solid ${C.border}`,
          boxShadow: '0 -6px 24px rgba(6,51,46,0.12)',
          padding: '10px 12px calc(10px + env(safe-area-inset-bottom))',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ minWidth: 88 }}>
          <div style={{ fontSize: 16, fontWeight: 900, color: C.text, lineHeight: 1.1 }}>{money(p.price * qty)}</div>
          {off > 0 && <div style={{ fontSize: 10.5, color: C.success, fontWeight: 800 }}>{off}% OFF</div>}
        </div>
        <Btn
          variant="light"
          disabled={p.stock === 0}
          onClick={add}
          style={{
            flex: 1,
            minHeight: 44,
            padding: '0 10px',
            fontSize: 12.5,
            fontWeight: 800,
            borderRadius: 10,
            background: added ? C.successSoft : C.tint,
            color: added ? C.success : C.primary,
          }}
        >
          <Icon name={added ? 'check' : 'cart'} size={16} />
          <span>{added ? 'Added' : 'Add to Cart'}</span>
        </Btn>
        <Btn
          disabled={p.stock === 0}
          onClick={buyNow}
          style={{ flex: 1, minHeight: 44, padding: '0 10px', fontSize: 13, fontWeight: 800, borderRadius: 10 }}
        >
          Buy Now
        </Btn>
      </div>
    </div>
  );
}
