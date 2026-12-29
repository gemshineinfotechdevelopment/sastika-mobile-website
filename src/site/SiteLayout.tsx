import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { C, discount, money } from '../theme';
import { useStore } from '../store';
import Icon, { type IconName } from '../components/Icon';
import { useFlyToCart } from '../components/FlyToCart';
import logoImg from '../assets/logo.png';
import { computeTotals } from './pricing';
import { isAccessory, isAppliance, isIPhone, isSmartphone } from '../categoryUtils';

const DRAWER_LINKS: { to: string; label: string; icon: IconName; badge?: string }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/mobiles', label: 'Mobiles', icon: 'phone' },
  { to: '/mobiles?type=smartphones', label: 'Smartphones', icon: 'cpu' },
  { to: '/accessories', label: 'Accessories', icon: 'headphones' },
  { to: '/appliances', label: 'Home Appliances', icon: 'tv', badge: 'New' },
  { to: '/mobiles?deals=1', label: 'Offers & Deals', icon: 'tag' },
  { to: '/services', label: 'Care & Repair Desk', icon: 'tool' },
  { to: '/orders', label: 'Track & My Orders', icon: 'truck' },
  { to: '/about', label: 'About Showroom', icon: 'award' },
  { to: '/contact', label: 'Contact & Store', icon: 'pin' },
];

const ALL_CATEGORY_ITEMS: {
  title: string;
  sub: string;
  to: string;
  icon: IconName;
  countKey?: 'phones' | 'iphones' | 'accessories' | 'appliances';
}[] = [
  { title: 'All Mobiles', sub: 'Latest 5G & Flagships', to: '/mobiles', icon: 'phone', countKey: 'phones' },
  { title: 'Smartphones', sub: 'Android 5G & Budget', to: '/mobiles?type=smartphones', icon: 'cpu', countKey: 'phones' },
  { title: 'Apple iPhones', sub: 'Official India Warranty', to: '/mobiles?type=iphones', icon: 'award', countKey: 'iphones' },
  { title: 'Accessories & Audio', sub: 'Chargers, TWS, Cases', to: '/accessories', icon: 'headphones', countKey: 'accessories' },
  { title: 'Home Appliances', sub: 'TVs, Fridges, Washers, AC', to: '/appliances', icon: 'tv', countKey: 'appliances' },
  { title: 'Special Offers', sub: 'Top Price Drops & Deals', to: '/mobiles?deals=1', icon: 'tag' },
  { title: 'Care & Repair', sub: 'OEM Screen & Battery', to: '/services', icon: 'tool' },
];

const LOCAL_PINS = ['626123', '626124', '626189', '626130'];

export default function SiteLayout() {
  const { pathname, search } = useLocation();
  const nav = useNavigate();
  const { cart, cartCount, wishlist, products, logo, user, logoutUser, authPromptModal, closeAuthPrompt, settings } = useStore();
  const [drawer, setDrawer] = useState(false);
  const [catSheetOpen, setCatSheetOpen] = useState(false);
  const [desktopCatOpen, setDesktopCatOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [savedPin, setSavedPin] = useState(() => {
    try {
      return localStorage.getItem('sastika:pincode') || '626189';
    } catch {
      return '626189';
    }
  });
  const [pinDraft, setPinDraft] = useState(savedPin);
  const [pinNote, setPinNote] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const [bump, setBump] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prevCount = useRef(cartCount);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const catMenuRef = useRef<HTMLDivElement>(null);
  const { registerCartTarget } = useFlyToCart();
  const prefersReduced = useReducedMotion();

  const totals = computeTotals(cart, products, '');
  const hideMobileBottomNav = pathname.startsWith('/product/') || pathname === '/checkout';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setDrawer(false);
    setCatSheetOpen(false);
    setDesktopCatOpen(false);
    setSearching(false);
  }, [pathname, search]);

  useEffect(() => {
    if (cartCount !== prevCount.current) {
      setBump(true);
      const t = window.setTimeout(() => setBump(false), 450);
      prevCount.current = cartCount;
      return () => window.clearTimeout(t);
    }
  }, [cartCount]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearching(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setDesktopCatOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const counts = {
    phones: products.filter((p) => isSmartphone(p.category, p.brand) || isIPhone(p.category, p.brand)).length,
    iphones: products.filter((p) => isIPhone(p.category, p.brand)).length,
    accessories: products.filter((p) => isAccessory(p.category)).length,
    appliances: products.filter((p) => isAppliance(p.category)).length,
  };

  const results = q.trim()
    ? products
        .filter((p) => `${p.name} ${p.brand} ${p.category} ${p.subCategory || ''}`.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 7)
    : [];

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = q.trim();
    if (!clean) return;
    setSearching(false);
    nav(`/mobiles?q=${encodeURIComponent(clean)}`);
  };

  const savePincode = () => {
    const clean = pinDraft.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6) {
      setPinNote('Enter a valid 6-digit pincode');
      return;
    }
    setSavedPin(clean);
    try {
      localStorage.setItem('sastika:pincode', clean);
    } catch {}
    if (LOCAL_PINS.includes(clean)) {
      setPinNote('Express same-day delivery & Cash on Delivery available in Sivakasi!');
    } else {
      setPinNote('Standard insured courier delivery available across Tamil Nadu.');
    }
  };

  const isNavActive = (path: string) => {
    const full = pathname + search;
    if (path === '/') return pathname === '/';
    if (path.includes('?')) return full === path;
    if (path === '/mobiles') return pathname === '/mobiles' && !search.includes('type=smartphones') && !search.includes('deals=1');
    return pathname === path;
  };

  const phoneNumber = settings?.phone || settings?.managerPhone || '+91 95434 34344';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: C.bg, color: C.text, width: '100%' }}>
      {/* ==================== 1. MOBILE STICKY HEADER (<1024px) ==================== */}
      <header
        className="site-mobile-header"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 80,
          background: scrolled
            ? 'rgba(5, 38, 34, 0.94)'
            : `linear-gradient(135deg, #052622 0%, ${C.primaryDark} 55%, ${C.primary} 100%)`,
          backdropFilter: scrolled ? 'blur(14px)' : undefined,
          WebkitBackdropFilter: scrolled ? 'blur(14px)' : undefined,
          color: '#fff',
          flexDirection: 'column',
          boxShadow: scrolled ? '0 8px 24px rgba(0,0,0,0.24)' : '0 4px 16px rgba(0,0,0,0.16)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          width: '100%',
          transition: 'background .28s ease, box-shadow .28s ease',
        }}
      >
        {/* Row 1: Menu + Compact Logo + Location + Wishlist + Cart */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 10px 6px',
            gap: 6,
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <button
              onClick={() => setDrawer(true)}
              style={{
                color: '#fff',
                minWidth: 44,
                minHeight: 44,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.08)',
              }}
              aria-label="Open menu"
            >
              <Icon name="menu" size={22} />
            </button>
            <div onClick={() => nav('/')} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', minWidth: 0 }}>
              <img
                src={logo || logoImg}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = logoImg;
                }}
                alt="Sastikaa Mobiles"
                style={{ width: 36, height: 36, borderRadius: '50%', border: '1.5px solid #d4af37', background: '#fff', objectFit: 'contain', padding: 2, flexShrink: 0 }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 900, fontSize: 13.5, letterSpacing: 0.3, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap' }}>
                  SASTIKAA
                </div>
                <div style={{ fontSize: 8.5, letterSpacing: 1.2, color: C.accent, fontWeight: 800, whiteSpace: 'nowrap' }}>
                  MOBILES • SIVAKASI
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              onClick={() => setPinModalOpen(true)}
              className="tap"
              aria-label="Delivery Location"
              title={`Delivering to ${savedPin}`}
              style={{
                minHeight: 44,
                padding: '0 8px',
                borderRadius: 10,
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              <Icon name="pin" size={14} color={C.accent} />
              <span>{savedPin}</span>
            </button>

            <button
              onClick={() => {
                if (!user) nav('/login?redirect=/account?tab=wishlist');
                else nav('/account?tab=wishlist');
              }}
              className="tap"
              aria-label="Wishlist"
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: 'rgba(255,255,255,0.1)',
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              <Icon name="heart" size={18} color="#fff" />
              {wishlist.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 5,
                    right: 5,
                    background: C.danger,
                    color: '#fff',
                    fontSize: 9,
                    fontWeight: 800,
                    borderRadius: 99,
                    minWidth: 15,
                    height: 15,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 3px',
                  }}
                >
                  {wishlist.length}
                </span>
              )}
            </button>

            <motion.button
              ref={(el) => registerCartTarget('mobile-header', el)}
              onClick={() => nav('/cart')}
              animate={bump && !prefersReduced ? { scale: [1, 1.18, 0.95, 1] } : { scale: 1 }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="tap"
              aria-label="Cart"
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: C.accent,
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              <Icon name="cart" size={19} color={C.primaryDark} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={prefersReduced ? false : { scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    background: C.danger,
                    color: '#fff',
                    fontSize: 9,
                    fontWeight: 900,
                    borderRadius: 99,
                    minWidth: 16,
                    height: 16,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 3px',
                  }}
                >
                  {cartCount}
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Row 2: Crisp Full-Width Mobile Search Bar */}
        <div style={{ padding: '0 10px 10px', width: '100%', position: 'relative' }}>
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#ffffff',
              borderRadius: 10,
              padding: '0 6px 0 12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              height: 40,
            }}
          >
            <Icon name="search" size={16} color={C.primary} />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSearching(true);
              }}
              onFocus={() => setSearching(true)}
              placeholder="Search mobiles, appliances, audio..."
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                outline: 'none',
                padding: '6px 8px',
                fontSize: 13,
                color: C.text,
                fontWeight: 500,
                minWidth: 0,
              }}
            />
            {q && (
              <button
                type="button"
                onClick={() => {
                  setQ('');
                  setSearching(false);
                }}
                aria-label="Clear search"
                style={{ width: 32, height: 32, display: 'grid', placeItems: 'center', color: C.muted }}
              >
                <Icon name="x" size={14} />
              </button>
            )}
          </form>

          {searching && q.trim().length > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 10,
                right: 10,
                top: 46,
                background: '#fff',
                borderRadius: 14,
                boxShadow: '0 16px 40px rgba(0,0,0,0.28)',
                border: `1px solid ${C.border}`,
                maxHeight: 310,
                overflowY: 'auto',
                zIndex: 95,
              }}
            >
              {results.length === 0 ? (
                <div style={{ padding: '16px 12px', fontSize: 12.5, color: C.muted, textAlign: 'center' }}>
                  No products found for "{q}"
                </div>
              ) : (
                <>
                  {results.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        nav(`/product/${p.id}`);
                        setSearching(false);
                        setQ('');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        borderBottom: `1px solid ${C.tint2}`,
                        cursor: 'pointer',
                        color: C.text,
                      }}
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 8, background: C.tint2, flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 12.5, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.name}
                        </div>
                        <div style={{ fontSize: 11, color: C.primary, fontWeight: 700 }}>
                          {money(p.price)} <span style={{ color: C.muted, fontWeight: 500 }}>• {p.brand}</span>
                        </div>
                      </div>
                      <Icon name="right" size={14} color={C.muted} />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleSearchSubmit()}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      fontSize: 12,
                      fontWeight: 800,
                      color: C.primary,
                      background: C.tint2,
                      textAlign: 'center',
                    }}
                  >
                    View all results for "{q}" →
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ==================== 2. DESKTOP STICKY HEADER (>=1024px) ==================== */}
      <header
        className="site-desktop-navbar"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 80,
          background: scrolled ? 'rgba(6, 51, 46, 0.94)' : '#06332e',
          backdropFilter: scrolled ? 'blur(14px)' : undefined,
          WebkitBackdropFilter: scrolled ? 'blur(14px)' : undefined,
          boxShadow: scrolled ? '0 10px 28px rgba(0,0,0,0.24)' : '0 4px 20px rgba(0,0,0,0.16)',
          width: '100%',
          transition: 'background .28s ease, box-shadow .28s ease',
        }}
      >
        {/* Top Utility Info Strip */}
        <div
          style={{
            background: '#04231f',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            color: 'rgba(255,255,255,0.82)',
            fontSize: 11.5,
            fontWeight: 600,
          }}
        >
          <div
            className="croma-container"
            style={{
              padding: '6px 28px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ color: C.accent, fontWeight: 800 }}>★ SIVAKASI'S TRUSTED ELECTRONICS SHOWROOM</span>
              <span>•</span>
              <span>100% Brand Sealed &amp; Official GST Invoice</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span>🕒 Open All 7 Days: 09:30 AM – 09:30 PM</span>
              <button onClick={() => nav('/services')} style={{ color: C.accent, fontWeight: 700 }}>
                Care &amp; Repair
              </button>
              <button onClick={() => nav('/orders')} style={{ color: '#fff', fontWeight: 700 }}>
                Track Order
              </button>
              <a href={`tel:${phoneNumber.replace(/\s+/g, '')}`} style={{ color: '#fff', fontWeight: 700 }}>
                📞 {phoneNumber}
              </a>
            </div>
          </div>
        </div>

        {/* Tier 1: Brand Logo + Search Bar + Location + Actions (Clean White Bar) */}
        <div
          style={{
            background: '#ffffff',
            borderBottom: `1px solid ${C.border}`,
            width: '100%',
          }}
        >
        <div
          className="croma-container"
          style={{
            padding: '12px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          {/* Brand Logo */}
          <div
            onClick={() => nav('/')}
            className="tap"
            style={{ display: 'flex', alignItems: 'center', gap: 11, cursor: 'pointer', flexShrink: 0 }}
          >
            <img
              src={logo || logoImg}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = logoImg;
              }}
              alt="Sastikaa Mobiles Logo"
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                objectFit: 'contain',
                padding: 2,
                border: '2px solid #d4af37',
                background: '#fff',
                flexShrink: 0,
              }}
            />
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 900, fontSize: 18, letterSpacing: 0.4, color: C.primaryDark }}>SASTIKAA MOBILES</div>
              <div style={{ fontSize: 9.5, letterSpacing: 1.8, color: C.primarySoft, fontWeight: 800, marginTop: 2 }}>
                SALES &amp; SERVICE • SIVAKASI
              </div>
            </div>
          </div>

          {/* Croma-style Large Search Bar */}
          <div ref={searchWrapRef} style={{ position: 'relative', flex: 1, maxWidth: 560 }}>
            <form
              onSubmit={handleSearchSubmit}
              style={{
                display: 'flex',
                alignItems: 'center',
                background: C.tint2,
                borderRadius: 10,
                padding: '2px 4px 2px 14px',
                boxShadow: '0 2px 10px rgba(11,74,67,0.06)',
                border: `1.5px solid ${C.border}`,
              }}
            >
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSearching(true);
                }}
                onFocus={() => setSearching(true)}
                placeholder="What are you looking for? (Phones, Smart TVs, Audio, Brands...)"
                style={{
                  flex: 1,
                  padding: '9px 8px 9px 0',
                  background: 'transparent',
                  border: 'none',
                  color: C.text,
                  outline: 'none',
                  fontSize: 13.5,
                  fontWeight: 500,
                }}
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    setQ('');
                    setSearching(false);
                  }}
                  style={{ color: C.muted, padding: '0 8px', display: 'grid', placeItems: 'center' }}
                  aria-label="Clear search"
                >
                  <Icon name="x" size={14} />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search"
                style={{
                  height: 36,
                  padding: '0 14px',
                  borderRadius: 8,
                  background: C.primary,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                  fontSize: 12.5,
                }}
              >
                <Icon name="search" size={16} color={C.accent} />
                <span>Search</span>
              </button>
            </form>

            {/* Desktop Live Search Dropdown */}
            <AnimatePresence>
              {searching && q.trim().length > 0 && (
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'absolute',
                    top: 48,
                    left: 0,
                    right: 0,
                    background: '#fff',
                    borderRadius: 14,
                    boxShadow: '0 18px 44px rgba(0,0,0,0.25)',
                    border: `1px solid ${C.border}`,
                    overflow: 'hidden',
                    zIndex: 95,
                  }}
                >
                <div
                  style={{
                    padding: '9px 16px',
                    background: C.tint2,
                    fontSize: 11,
                    fontWeight: 800,
                    color: C.primarySoft,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>SEARCH RESULTS ({results.length})</span>
                  <button type="button" onClick={() => setSearching(false)} style={{ color: C.muted, fontSize: 11 }}>
                    ✕ Close
                  </button>
                </div>
                {results.length === 0 ? (
                  <div style={{ padding: '22px 16px', fontSize: 13, color: C.muted, textAlign: 'center' }}>
                    No products found for "{q}"
                  </div>
                ) : (
                  <>
                    {results.map((p) => {
                      const off = discount(p.price, p.mrp);
                      return (
                        <div
                          key={p.id}
                          onClick={() => {
                            nav(`/product/${p.id}`);
                            setSearching(false);
                            setQ('');
                          }}
                          className="row-hover"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '10px 16px',
                            cursor: 'pointer',
                            borderBottom: `1px solid ${C.tint2}`,
                          }}
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 8, background: C.tint2 }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text }}>{p.name}</div>
                            <div style={{ fontSize: 11.5, color: C.muted, display: 'flex', gap: 8, alignItems: 'center' }}>
                              <span>{p.brand}</span>
                              <span>•</span>
                              <b style={{ color: C.primary }}>{money(p.price)}</b>
                              {off > 0 && <span style={{ color: C.success, fontWeight: 700 }}>{off}% off</span>}
                            </div>
                          </div>
                          <Icon name="right" size={14} color={C.muted} />
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit()}
                      style={{
                        width: '100%',
                        padding: '11px 16px',
                        fontSize: 12.5,
                        fontWeight: 800,
                        color: C.primary,
                        background: C.tint,
                        textAlign: 'center',
                      }}
                    >
                      Explore all matching products for "{q}" →
                    </button>
                  </>
                )}
              </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Quick Actions: Location + Account + Wishlist + Cart */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <button
              onClick={() => setPinModalOpen(true)}
              className="tap"
              title="Change delivery pincode"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '7px 12px',
                borderRadius: 10,
                background: C.tint2,
                border: `1px solid ${C.border}`,
                color: C.primaryDark,
                textAlign: 'left',
              }}
            >
              <Icon name="pin" size={16} color={C.primary} />
              <div style={{ lineHeight: 1.15 }}>
                <div style={{ fontSize: 9.5, color: C.muted, fontWeight: 600 }}>Deliver to</div>
                <div style={{ fontSize: 12, fontWeight: 800 }}>Sivakasi {savedPin}</div>
              </div>
            </button>

            {user ? (
              <button
                onClick={() => nav('/orders')}
                className="tap"
                title={`Account (${user.name})`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 12px',
                  borderRadius: 10,
                  background: C.tint2,
                  border: `1px solid ${C.border}`,
                  color: C.primaryDark,
                  height: 40,
                }}
              >
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: C.accent,
                    color: C.primaryDark,
                    fontSize: 12,
                    fontWeight: 900,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 800 }}>{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                onClick={() => nav('/login')}
                className="tap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '0 14px',
                  height: 40,
                  borderRadius: 10,
                  background: C.tint2,
                  border: `1px solid ${C.border}`,
                  color: C.primaryDark,
                  fontSize: 12.5,
                  fontWeight: 800,
                }}
              >
                <Icon name="user" size={15} color={C.primaryDark} />
                <span>Sign In</span>
              </button>
            )}

            <button
              onClick={() => {
                if (!user) nav('/login?redirect=/account?tab=wishlist');
                else nav('/account?tab=wishlist');
              }}
              className="tap"
              title="Wishlist"
              aria-label="Wishlist"
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: C.tint2,
                border: `1px solid ${C.border}`,
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
              }}
            >
              <Icon name="heart" size={19} color={C.primaryDark} />
              {wishlist.length > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -5,
                    right: -5,
                    background: C.danger,
                    color: '#fff',
                    fontSize: 9.5,
                    fontWeight: 800,
                    borderRadius: 99,
                    minWidth: 16,
                    height: 16,
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 3px',
                    border: '2px solid #ffffff',
                  }}
                >
                  {wishlist.length}
                </span>
              )}
            </button>

            <motion.button
              ref={(el) => registerCartTarget('desktop', el)}
              onClick={() => nav('/cart')}
              animate={bump && !prefersReduced ? { scale: [1, 1.12, 0.96, 1] } : { scale: 1 }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="tap"
              title="Shopping Cart"
              aria-label="Cart"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 16px',
                height: 40,
                borderRadius: 10,
                background: C.accent,
                color: C.primaryDark,
                fontWeight: 800,
                fontSize: 13,
                boxShadow: '0 3px 12px rgba(246,196,69,0.32)',
              }}
            >
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Icon name="cart" size={18} color={C.primaryDark} />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={prefersReduced ? false : { scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 18 }}
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: -9,
                      background: C.danger,
                      color: '#ffffff',
                      fontSize: 9.5,
                      fontWeight: 900,
                      borderRadius: 99,
                      minWidth: 16,
                      height: 16,
                      display: 'grid',
                      placeItems: 'center',
                      padding: '0 3px',
                      border: `2px solid ${C.accent}`,
                    }}
                  >
                    {cartCount}
                  </motion.span>
                )}
              </div>
              <span>Cart</span>
              {totals.payable > 0 && <span style={{ fontWeight: 900 }}>• {money(totals.payable)}</span>}
            </motion.button>
          </div>
        </div>
        </div>

        {/* Tier 2: Croma-style Primary Navigation Bar */}
        <div
          style={{
            background: '#0b4a43',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            width: '100%',
          }}
        >
          <div
            className="croma-container"
            style={{
              padding: '0 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {/* All Categories Interactive Popover */}
              <div ref={catMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setDesktopCatOpen((v) => !v)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '11px 14px',
                    fontSize: 13,
                    fontWeight: 800,
                    color: desktopCatOpen ? C.primaryDark : '#fff',
                    background: desktopCatOpen ? C.accent : 'rgba(255,255,255,0.1)',
                    borderRadius: '8px 8px 0 0',
                    marginTop: 4,
                    transition: 'all .18s ease',
                  }}
                >
                  <Icon name="grid" size={15} />
                  <span>All Categories</span>
                  <Icon name="down" size={13} />
                </button>

                <AnimatePresence>
                  {desktopCatOpen && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        width: 340,
                        background: '#fff',
                        borderRadius: '0 14px 14px 14px',
                        boxShadow: '0 18px 46px rgba(0,0,0,0.22)',
                        border: `1px solid ${C.border}`,
                        padding: 10,
                        zIndex: 99,
                      }}
                    >
                    {ALL_CATEGORY_ITEMS.map((item) => {
                      const count = item.countKey ? counts[item.countKey] : undefined;
                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => {
                            setDesktopCatOpen(false);
                            nav(item.to);
                          }}
                          className="row-hover"
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '10px 12px',
                            borderRadius: 10,
                            textAlign: 'left',
                          }}
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 10,
                              background: C.tint,
                              color: C.primary,
                              display: 'grid',
                              placeItems: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Icon name={item.icon} size={18} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 800, fontSize: 13, color: C.text }}>{item.title}</div>
                            <div style={{ fontSize: 11, color: C.muted }}>{item.sub}</div>
                          </div>
                          {count !== undefined && count > 0 && (
                            <span style={{ fontSize: 10.5, fontWeight: 800, color: C.primary, background: C.tint2, padding: '2px 8px', borderRadius: 99 }}>
                              {count}
                            </span>
                          )}
                          <Icon name="right" size={14} color={C.muted} />
                        </button>
                      );
                    })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {[
                { to: '/', label: 'Home', icon: 'home' as IconName },
                { to: '/mobiles', label: 'Mobiles', icon: 'phone' as IconName },
                { to: '/mobiles?type=smartphones', label: 'Smartphones', icon: 'cpu' as IconName },
                { to: '/accessories', label: 'Accessories', icon: 'headphones' as IconName },
                { to: '/appliances', label: 'Home Appliances', icon: 'tv' as IconName },
                { to: '/mobiles?deals=1', label: 'Offers', icon: 'tag' as IconName },
                { to: '/contact', label: 'Contact', icon: 'pin' as IconName },
              ].map((l) => {
                const active = isNavActive(l.to);
                return (
                  <button
                    key={l.to}
                    type="button"
                    onClick={() => nav(l.to)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '12px 13px',
                      fontSize: 13,
                      fontWeight: active ? 800 : 600,
                      color: active ? C.accent : 'rgba(255,255,255,0.9)',
                      borderBottom: active ? `3px solid ${C.accent}` : '3px solid transparent',
                      transition: 'all .18s ease',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span>{l.label}</span>
                  </button>
                );
              })}
            </nav>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <button
                type="button"
                onClick={() => nav('/about')}
                style={{ fontSize: 12.5, fontWeight: 600, color: pathname === '/about' ? C.accent : 'rgba(255,255,255,0.82)', whiteSpace: 'nowrap' }}
              >
                About Showroom
              </button>
              <button
                type="button"
                onClick={() => nav('/services')}
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: C.primaryDark,
                  background: C.accent,
                  padding: '5px 12px',
                  borderRadius: 99,
                  whiteSpace: 'nowrap',
                }}
              >
                Repair Desk
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== 3. MAIN CONTENT AREA WITH SMOOTH ROUTE TRANSITIONS ==================== */}
      <main
        style={{
          flex: 1,
          width: '100%',
          minHeight: '70vh',
          paddingBottom: hideMobileBottomNav ? 72 : undefined,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ==================== 4. PROFESSIONAL FOOTER ==================== */}
      <footer
        className="desktop-footer"
        style={{
          background: `linear-gradient(175deg, #072f2a, #041d1a)`,
          color: '#fff',
          marginTop: 44,
          borderTop: `3px solid ${C.accent}`,
          padding: '48px 32px 24px',
        }}
      >
        <div
          className="croma-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 32,
            paddingBottom: 32,
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {/* Column 1: Brand & Showroom */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <img
                src={logo || logoImg}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = logoImg;
                }}
                alt="Sastikaa Mobiles"
                style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'contain', padding: 2, border: '2px solid #d4af37', background: '#fff' }}
              />
              <div>
                <div style={{ fontWeight: 900, fontSize: 17, color: '#fff' }}>{settings?.business || 'Sastikaa Mobiles'}</div>
                <div style={{ fontSize: 10, letterSpacing: 1.8, color: C.accent, fontWeight: 800 }}>SALES &amp; SERVICE</div>
              </div>
            </div>
            <p style={{ fontSize: 12.5, lineHeight: 1.65, color: 'rgba(255,255,255,0.75)', margin: '0 0 14px' }}>
              Sivakasi's premier multi-brand smartphone, electronics &amp; home appliance showroom with official GST billing and certified service desk.
            </p>
            <div style={{ fontSize: 12, lineHeight: 1.85, color: 'rgba(255,255,255,0.88)' }}>
              <div>📍 {settings?.address || 'Sri Renga Complex, Near Kennedy Medicals, Sithurajapuram, Sivakasi - 626189.'}</div>
              <div>📞 {phoneNumber}</div>
              <div>📄 GSTIN: {settings?.gstin || '33BQTPJ5275L1Z6'}</div>
            </div>
          </div>

          {/* Column 2: Shop Categories */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 1.2, color: C.accent, marginBottom: 14 }}>SHOP CATEGORIES</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13, color: 'rgba(255,255,255,0.82)', alignItems: 'flex-start' }}>
              <button onClick={() => nav('/mobiles')}>All Mobiles &amp; 5G Phones</button>
              <button onClick={() => nav('/mobiles?type=smartphones')}>Android Smartphones</button>
              <button onClick={() => nav('/mobiles?type=iphones')}>Apple iPhones</button>
              <button onClick={() => nav('/accessories')}>Accessories &amp; Audio</button>
              <button onClick={() => nav('/appliances')}>Home Appliances &amp; TVs</button>
              <button onClick={() => nav('/mobiles?deals=1')}>Special Offers &amp; Price Drops</button>
            </div>
          </div>

          {/* Column 3: Customer Care */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 1.2, color: C.accent, marginBottom: 14 }}>CUSTOMER CARE</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13, color: 'rgba(255,255,255,0.82)', alignItems: 'flex-start' }}>
              <button onClick={() => nav('/services')}>Book Repair &amp; Service Desk</button>
              <button onClick={() => nav('/orders')}>Track &amp; Manage Orders</button>
              <button onClick={() => nav(user ? '/account?tab=wishlist' : '/login?redirect=/account?tab=wishlist')}>My Wishlist</button>
              <button onClick={() => nav('/cart')}>Shopping Cart</button>
              <button onClick={() => nav('/about')}>About Our Showroom</button>
              <button onClick={() => nav('/contact')}>Store Locator &amp; Contact</button>
            </div>
          </div>

          {/* Column 4: Store Promise & Payments */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 1.2, color: C.accent, marginBottom: 14 }}>STORE PROMISE</div>
            <div style={{ fontSize: 12.5, lineHeight: 1.75, color: 'rgba(255,255,255,0.78)' }}>
              <div>✓ 100% Original Brand Sealed Devices</div>
              <div>✓ Official GST Tax Invoice Included</div>
              <div>✓ Same-Day Delivery in Sivakasi</div>
              <div>✓ Safe Razorpay UPI, Cards &amp; COD</div>
              <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: 'rgba(246,196,69,0.12)', border: '1px solid rgba(246,196,69,0.28)' }}>
                <b style={{ color: C.accent, fontSize: 12 }}>Showroom Hours:</b>
                <div style={{ fontSize: 12, color: '#fff', marginTop: 2 }}>09:30 AM – 09:30 PM (Mon - Sun)</div>
              </div>
            </div>
          </div>
        </div>

        <div
          className="croma-container"
          style={{
            paddingTop: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: 'rgba(255,255,255,0.65)',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>© 2026 <b>Sastikaa Mobiles</b>. All Rights Reserved. Sithurajapuram, Sivakasi.</div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ color: C.accent, fontWeight: 700 }}>● 100% Secure Checkout</span>
            <button onClick={() => nav('/about')} style={{ color: 'rgba(255,255,255,0.85)' }}>About</button>
            <button onClick={() => nav('/contact')} style={{ color: 'rgba(255,255,255,0.85)' }}>Contact</button>
          </div>
        </div>
      </footer>

      {/* ==================== 5. MOBILE BOTTOM NAVIGATION (<1024px) ==================== */}
      {!hideMobileBottomNav && (
        <nav
          className="site-mobile-bottom-nav"
          aria-label="Mobile navigation"
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 85,
            background: '#ffffff',
            borderTop: `1px solid ${C.border}`,
            boxShadow: '0 -4px 20px rgba(6,51,46,0.08)',
            gridTemplateColumns: 'repeat(5, 1fr)',
            padding: '4px 4px calc(6px + env(safe-area-inset-bottom))',
          }}
        >
          {[
            {
              key: 'home',
              label: 'Home',
              icon: 'home' as IconName,
              active: pathname === '/',
              onClick: () => nav('/'),
            },
            {
              key: 'categories',
              label: 'Categories',
              icon: 'grid' as IconName,
              active: catSheetOpen || pathname === '/mobiles' || pathname === '/accessories' || pathname === '/appliances',
              onClick: () => setCatSheetOpen(true),
            },
            {
              key: 'wishlist',
              label: 'Wishlist',
              icon: 'heart' as IconName,
              active: pathname === '/account' && search.includes('wishlist'),
              badge: wishlist.length,
              onClick: () => nav(user ? '/account?tab=wishlist' : '/login?redirect=/account?tab=wishlist'),
            },
            {
              key: 'account',
              label: 'Account',
              icon: 'user' as IconName,
              active: pathname === '/orders' || (pathname === '/account' && !search.includes('wishlist')) || pathname === '/login',
              onClick: () => nav(user ? '/orders' : '/login'),
            },
            {
              key: 'cart',
              label: 'Cart',
              icon: 'cart' as IconName,
              active: pathname === '/cart',
              badge: cartCount,
              onClick: () => nav('/cart'),
            },
          ].map((item) => (
            <button
              key={item.key}
              ref={item.key === 'cart' ? (el) => registerCartTarget('mobile-bottom', el) : undefined}
              type="button"
              onClick={item.onClick}
              className="tap"
              style={{
                minHeight: 48,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                color: item.active ? C.primary : C.muted,
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  padding: '3px 12px',
                  borderRadius: 99,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {item.active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 99,
                      background: C.tint,
                      zIndex: 0,
                    }}
                  />
                )}
                <Icon name={item.icon} size={19} color={item.active ? C.primary : C.muted} stroke={item.active ? 2.4 : 1.9} style={{ position: 'relative', zIndex: 1 }} />
                {item.badge !== undefined && item.badge > 0 && (
                  <motion.span
                    key={item.badge}
                    initial={prefersReduced ? false : { scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    style={{
                      position: 'absolute',
                      top: -2,
                      right: 4,
                      background: C.danger,
                      color: '#fff',
                      fontSize: 9,
                      fontWeight: 900,
                      borderRadius: 99,
                      minWidth: 15,
                      height: 15,
                      display: 'grid',
                      placeItems: 'center',
                      padding: '0 3px',
                      border: '1.5px solid #fff',
                      zIndex: 2,
                    }}
                  >
                    {item.badge}
                  </motion.span>
                )}
              </div>
              <span style={{ fontSize: 10.5, fontWeight: item.active ? 800 : 600 }}>{item.label}</span>
            </button>
          ))}
        </nav>
      )}

      {/* ==================== 6. MOBILE CATEGORIES SHEET ==================== */}
      <AnimatePresence>
        {catSheetOpen && (
          <>
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setCatSheetOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(6,51,46,0.55)', zIndex: 110 }}
            />
            <motion.div
              initial={prefersReduced ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 111,
                background: '#fff',
                borderRadius: '20px 20px 0 0',
                padding: '16px 16px calc(20px + env(safe-area-inset-bottom))',
                maxHeight: '80vh',
                overflowY: 'auto',
                boxShadow: '0 -10px 40px rgba(0,0,0,0.22)',
              }}
            >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: C.primarySoft, letterSpacing: 1 }}>BROWSE STORE</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: C.text }}>All Categories</div>
              </div>
              <button
                type="button"
                onClick={() => setCatSheetOpen(false)}
                aria-label="Close categories"
                style={{ width: 40, height: 40, borderRadius: 99, background: C.tint2, display: 'grid', placeItems: 'center', color: C.muted }}
              >
                <Icon name="x" size={18} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {ALL_CATEGORY_ITEMS.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    setCatSheetOpen(false);
                    nav(item.to);
                  }}
                  className="tap"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 10px',
                    borderRadius: 14,
                    border: `1px solid ${C.border}`,
                    background: '#fff',
                    textAlign: 'left',
                    minHeight: 62,
                  }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: C.tint, color: C.primary, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon name={item.icon} size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 12.5, color: C.text }}>{item.title}</div>
                    <div style={{ fontSize: 10.5, color: C.muted }}>{item.sub}</div>
                  </div>
                </button>
              ))}
            </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ==================== 7. SLIDE-OUT MOBILE DRAWER ==================== */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setDrawer(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(6,51,46,.55)', zIndex: 110 }}
            />
            <motion.aside
              initial={prefersReduced ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'fixed',
                top: 0,
                bottom: 0,
                left: 0,
                width: 300,
                maxWidth: '86vw',
                background: `linear-gradient(185deg, #072a25 0%, ${C.primaryDark} 50%, #052622 100%)`,
                color: '#fff',
                zIndex: 111,
                padding: '20px 18px',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                boxShadow: '4px 0 24px rgba(0,0,0,0.3)',
              }}
            >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div onClick={() => { setDrawer(false); nav('/'); }} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                <img
                  src={logo || logoImg}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = logoImg;
                  }}
                  alt="Sastikaa Mobiles"
                  style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid #d4af37', background: '#fff' }}
                />
                <div>
                  <div style={{ fontWeight: 900, fontSize: 16, color: '#fff' }}>SASTIKAA</div>
                  <div style={{ color: C.accent, fontSize: 9.5, letterSpacing: 2, fontWeight: 800 }}>MOBILES</div>
                </div>
              </div>
              <button onClick={() => setDrawer(false)} style={{ color: '#fff', width: 40, height: 40, display: 'grid', placeItems: 'center' }} aria-label="Close">
                <Icon name="x" size={22} />
              </button>
            </div>

            {user ? (
              <div style={{ padding: '12px 14px', borderRadius: 14, background: 'rgba(255,255,255,0.1)', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: C.accent, color: C.primaryDark, fontWeight: 900, fontSize: 14, display: 'grid', placeItems: 'center' }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 13.5, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    onClick={() => { setDrawer(false); nav('/orders'); }}
                    style={{ flex: 1, padding: '8px 0', borderRadius: 8, background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 11.5, fontWeight: 700 }}
                  >
                    My Orders
                  </button>
                  <button
                    onClick={() => { logoutUser(); setDrawer(false); }}
                    style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(229,72,77,0.25)', color: '#ff8589', fontSize: 11.5, fontWeight: 800 }}
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => { setDrawer(false); nav('/login'); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: C.accent,
                  color: C.primaryDark,
                  fontWeight: 800,
                  fontSize: 13.5,
                  marginBottom: 14,
                }}
              >
                <Icon name="user" size={16} /> Sign In / Register
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                onClick={() => { setDrawer(false); nav('/admin'); }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'rgba(246,196,69,0.18)',
                  border: '1px solid rgba(246,196,69,0.3)',
                  color: C.accent,
                  fontWeight: 800,
                  fontSize: 12,
                  marginBottom: 12,
                }}
              >
                <Icon name="zap" size={14} /> Admin Portal ⚡
              </button>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {DRAWER_LINKS.map((d) => {
                const active = isNavActive(d.to);
                return (
                  <button
                    key={d.to}
                    type="button"
                    onClick={() => { setDrawer(false); nav(d.to); }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '11px 12px',
                      borderRadius: 10,
                      fontWeight: 700,
                      fontSize: 13.5,
                      background: active ? 'rgba(246,196,69,0.18)' : 'transparent',
                      color: active ? C.accent : '#fff',
                      textAlign: 'left',
                    }}
                  >
                    <Icon name={d.icon} size={18} />
                    <span style={{ flex: 1 }}>{d.label}</span>
                    {d.badge && (
                      <span style={{ background: C.accent, color: C.primaryDark, fontSize: 9.5, fontWeight: 800, padding: '2px 7px', borderRadius: 99 }}>
                        {d.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 'auto', padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.08)', color: '#fff', fontSize: 12 }}>
              <div style={{ fontWeight: 800, color: C.accent, marginBottom: 2 }}>Showroom Support</div>
              Call / WhatsApp: {phoneNumber}
            </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ==================== 8. PINCODE DELIVERY MODAL ==================== */}
      {pinModalOpen && (
        <div
          onClick={() => setPinModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(6,42,37,0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 400,
              background: '#fff',
              borderRadius: 18,
              padding: 22,
              boxShadow: '0 20px 50px rgba(0,0,0,0.28)',
              border: `1px solid ${C.border}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="pin" size={18} color={C.primary} />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Choose Delivery Pincode</h3>
              </div>
              <button onClick={() => setPinModalOpen(false)} aria-label="Close" style={{ color: C.muted }}>
                <Icon name="x" size={18} />
              </button>
            </div>
            <p style={{ margin: '0 0 14px', fontSize: 12.5, color: C.muted, lineHeight: 1.5 }}>
              Same-day express delivery &amp; Cash on Delivery is available across Sivakasi &amp; Sithurajapuram (e.g. 626189, 626123).
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={pinDraft}
                onChange={(e) => {
                  setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setPinNote(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && savePincode()}
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit pincode"
                style={{ flex: 1, padding: '11px 12px', borderRadius: 10, border: `1.5px solid ${C.border}`, fontSize: 14, fontWeight: 700 }}
              />
              <button
                type="button"
                onClick={savePincode}
                style={{ padding: '0 18px', borderRadius: 10, background: C.primary, color: '#fff', fontWeight: 800, fontSize: 13 }}
              >
                Apply
              </button>
            </div>
            {pinNote && (
              <div style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: C.success }}>
                ✓ {pinNote}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 9. GLOBAL AUTH PROMPT MODAL ==================== */}
      {authPromptModal.open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(6, 42, 37, 0.65)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            animation: 'fadeIn .2s ease',
          }}
          onClick={closeAuthPrompt}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 390,
              background: '#ffffff',
              borderRadius: 20,
              padding: '24px 22px 20px',
              boxShadow: '0 20px 45px rgba(0,0,0,0.25)',
              border: `1.5px solid ${C.border}`,
              textAlign: 'center',
              animation: 'pop .25s cubic-bezier(.2,.8,.2,1)',
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: C.tint,
                border: `2px solid ${C.primarySoft}`,
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 14px',
                color: C.primary,
                fontSize: 26,
              }}
            >
              🔒
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 900, color: C.text }}>
              {authPromptModal.title || 'Sign In Required'}
            </h3>
            <p style={{ margin: '0 0 20px', fontSize: 13, color: '#4b5563', lineHeight: 1.55 }}>
              {authPromptModal.message}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <button
                type="button"
                onClick={() => {
                  const target = authPromptModal.redirectUrl ? `?redirect=${encodeURIComponent(authPromptModal.redirectUrl)}` : '';
                  closeAuthPrompt();
                  nav(`/login${target}`);
                }}
                style={{
                  width: '100%',
                  padding: '12px 18px',
                  borderRadius: 12,
                  background: `linear-gradient(135deg, ${C.primaryDark}, ${C.primarySoft})`,
                  color: '#ffffff',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                Sign In to Account →
              </button>
              <button
                type="button"
                onClick={closeAuthPrompt}
                style={{
                  width: '100%',
                  padding: '10px 18px',
                  borderRadius: 12,
                  background: 'none',
                  color: C.muted,
                  fontSize: 13,
                  fontWeight: 700,
                  border: `1px solid ${C.border}`,
                }}
              >
                Keep Browsing (View Only)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
