import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { getUniqueProductBrands, TESTIMONIALS } from '../data';
import { C, discount, money } from '../theme';
import { useStore } from '../store';
import { isSmartphone, isIPhone, isAccessory, isAppliance } from '../categoryUtils';
import Icon, { type IconName } from '../components/Icon';
import ProductArt from '../components/ProductArt';
import { CountUp, FillBar, Marquee, ParallaxLayer, StaggerGrid, StaggerItem, Tilt3DCard, useCanTilt, useCountdown } from '../components/anim';
import { Btn, Pill, ProductGridSkeleton, SectionHead, Stars } from './ui';
import ProductCard from './ProductCard';
import type { FlashDealConfig } from '../types';
import heroBannerImg from '../assets/hero-banner.png';

export default function Home() {
  const nav = useNavigate();
  const { products, productsLoading, addToCart, flashDeal, recentlyViewed, clearRecentlyViewed } = useStore();

  const phones = useMemo(
    () => products.filter((p) => isSmartphone(p.category, p.brand) || isIPhone(p.category, p.brand)),
    [products],
  );
  const gear = useMemo(() => products.filter((p) => isAccessory(p.category)), [products]);
  const appliances = useMemo(() => products.filter((p) => isAppliance(p.category)), [products]);

  const bestSellingPhones = useMemo(
    () =>
      [...(phones.length > 0 ? phones : products)]
        .sort((a, b) => (b.reviews || 0) * 2 + (b.rating || 0) * 10 - ((a.reviews || 0) * 2 + (a.rating || 0) * 10))
        .slice(0, 5),
    [phones, products],
  );

  const latestArrivals = useMemo(() => (phones.length > 0 ? phones : products).slice(0, 5), [phones, products]);

  const topOffers = useMemo(
    () =>
      [...products]
        .filter((p) => discount(p.price, p.mrp) > 0)
        .sort((a, b) => discount(b.price, b.mrp) - discount(a.price, a.mrp))
        .slice(0, 5),
    [products],
  );

  const heroProducts = useMemo(() => {
    const picked: typeof products = [];
    const seen = new Set<string>();
    const pool = [...phones, ...topOffers, ...appliances, ...products];
    for (const item of pool) {
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        picked.push(item);
      }
      if (picked.length >= 3) break;
    }
    return picked;
  }, [phones, topOffers, appliances, products]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 5),
    [recentlyViewed, products],
  );

  const brandList = useMemo(() => getUniqueProductBrands(products), [products]);
  const marqueeBrands = useMemo(() => {
    if (brandList.length === 0) return [];
    let list = [...brandList];
    while (list.length < 16) list = [...list, ...brandList];
    return list;
  }, [brandList]);

  const isDealActive = useMemo(() => {
    if (!flashDeal?.isActive) return false;
    if (!flashDeal.items || flashDeal.items.length === 0) return false;
    if (!flashDeal.endTime) return false;
    const target = new Date(flashDeal.endTime).getTime();
    return !isNaN(target) && target > Date.now();
  }, [flashDeal]);

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* Cinematic Brand-Gradient 3D Hero Carousel (Max 3 Slides) */}
      <HeroCarousel
        heroProducts={heroProducts}
        onAllMobiles={() => nav('/mobiles')}
      />

      {/* Main Content Shell (max-width 1440px on desktop) */}
      <div className="site-page-container">
        {/* 1. Trust Benefits Strip (Moved cleanly out of hero) */}
        <TrustBenefitsStrip />

        {/* 2. Shop by Categories */}
        <CategoriesSection
          counts={{
            phones: phones.length,
            gear: gear.length,
            appliances: appliances.length,
            deals: topOffers.length,
          }}
        />

        {/* 3. Best Selling Smartphones */}
        <section style={{ padding: '32px 0 0' }}>
          <SectionHead
            badge="CUSTOMER FAVOURITES"
            title="Best Selling Smartphones"
            sub="Top rated & most popular models in Sivakasi"
            action="View All Smartphones"
            onAction={() => nav('/mobiles')}
          />
          {productsLoading && bestSellingPhones.length === 0 ? (
            <ProductGridSkeleton count={5} />
          ) : bestSellingPhones.length > 0 ? (
            <StaggerGrid className="mobile-carousel-strip dense">
              {bestSellingPhones.map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <EmptySectionBanner
              icon="phone"
              title="Smartphones catalogue updates live"
              sub="Products published from the Admin portal appear here immediately."
              cta="Browse All Categories"
              onCta={() => nav('/mobiles')}
            />
          )}
        </section>

        {/* 4. Latest Arrivals */}
        {latestArrivals.length > 0 && (
          <section style={{ padding: '34px 0 0' }}>
            <SectionHead
              badge="JUST LAUNCHED"
              title="Latest Arrivals"
              sub="Newly stocked 5G models ready for instant dispatch"
              action="All New Arrivals"
              onAction={() => nav('/mobiles')}
            />
            <StaggerGrid className="mobile-carousel-strip dense">
              {latestArrivals.map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* 5. Special Offers (Live Flash Deal + Top Price Drops) */}
        {isDealActive && <FlashDeal deal={flashDeal} onAdd={addToCart} />}
        {topOffers.length > 0 && (
          <section id="offers" style={{ padding: '34px 0 0' }}>
            <SectionHead
              badge="DEALS & SAVINGS"
              title="Special Offers"
              sub="Maximum savings on genuine devices and accessories"
              action="All Deals"
              onAction={() => nav('/mobiles?deals=1')}
            />
            <StaggerGrid className="mobile-carousel-strip dense">
              {topOffers.map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* 6. Popular Brands */}
        {brandList.length > 0 && (
          <section style={{ padding: '34px 0 0' }}>
            <SectionHead
              badge="AUTHORIZED PARTNERS"
              title="Popular Brands"
              sub="Select a brand to filter genuine in-stock models"
              action="All Brands"
              onAction={() => nav('/mobiles')}
            />
            <div className="brands-showcase-grid" style={{ marginBottom: 16 }}>
              {brandList.map((b) => {
                const count = products.filter((p) => p.brand.toLowerCase() === b.toLowerCase()).length;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => nav(`/mobiles?brand=${encodeURIComponent(b)}`)}
                    className="lift tap"
                    style={{
                      background: '#fff',
                      borderRadius: 14,
                      border: `1px solid ${C.border}`,
                      padding: '16px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 15, color: C.primary }}>{b}</div>
                      <div style={{ fontSize: 11.5, color: C.muted, fontWeight: 600, marginTop: 2 }}>
                        {count} {count === 1 ? 'model' : 'models'}
                      </div>
                    </div>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        background: C.tint2,
                        color: C.primary,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon name="right" size={16} />
                    </div>
                  </button>
                );
              })}
            </div>
            <Marquee speed={75} repeat={2} pauseOnHover={true}>
              {marqueeBrands.map((b, idx) => (
                <div
                  key={`${b}-${idx}`}
                  onClick={() => nav(`/mobiles?brand=${encodeURIComponent(b)}`)}
                  style={{
                    padding: '8px 20px',
                    borderRadius: 99,
                    background: '#fff',
                    border: `1px solid ${C.border}`,
                    fontWeight: 800,
                    fontSize: 13,
                    color: C.primary,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span style={{ color: C.accent }}>★</span>
                  <span>{b}</span>
                </div>
              ))}
            </Marquee>
          </section>
        )}

        {/* Spotlight Banner (Top Recommendation) */}
        <Spotlight onBuy={(id) => nav(`/product/${id}`)} />

        {/* 9. Recommended Accessories */}
        <section style={{ padding: '36px 0 0' }}>
          <SectionHead
            badge="ESSENTIAL GEAR"
            title="Recommended Accessories & Audio"
            sub="Fast GaN chargers, ANC earbuds, cases & genuine add-ons"
            action="Explore Accessories"
            onAction={() => nav('/accessories')}
          />
          {gear.length > 0 ? (
            <StaggerGrid className="mobile-carousel-strip dense">
              {gear.slice(0, 5).map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <EmptySectionBanner
              icon="headphones"
              title="Original Chargers, TWS Earbuds & Cases"
              sub="Discover brand-original audio and fast charging accessories in our Accessories section."
              cta="Browse Accessories"
              onCta={() => nav('/accessories')}
            />
          )}
        </section>

        {/* Home Appliances Showcase (when available) */}
        {appliances.length > 0 && (
          <section style={{ padding: '36px 0 0' }}>
            <SectionHead
              badge="HOME ELECTRONICS"
              title="Smart Home Appliances"
              sub="4K Smart TVs, Inverter Refrigerators, Washing Machines & ACs"
              action="All Appliances"
              onAction={() => nav('/appliances')}
            />
            <StaggerGrid className="mobile-carousel-strip dense">
              {appliances.slice(0, 5).map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* 10. Recently Viewed Products */}
        {recentProducts.length > 0 && (
          <section style={{ padding: '36px 0 0' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 1.2, color: C.primarySoft }}>PICK UP WHERE YOU LEFT OFF</div>
                <h2 style={{ margin: '3px 0 0', fontSize: 'clamp(18px, 2.3vw, 24px)', fontWeight: 800, letterSpacing: -0.4 }}>
                  Recently Viewed Products
                </h2>
              </div>
              <button
                type="button"
                onClick={clearRecentlyViewed}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: C.muted,
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: `1px solid ${C.border}`,
                  background: '#fff',
                }}
              >
                Clear History
              </button>
            </div>
            <StaggerGrid className="mobile-carousel-strip dense">
              {recentProducts.map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} compact />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* Showroom Stats & Care Services */}
        <StatsBand totalCount={products.length} />
        <CareServices onOpen={() => nav('/services')} />
        <TrustShield />
        <Testimonials />
      </div>
    </div>
  );
}

/* -------------------------------- HERO CAROUSEL ------------------------------- */

const HERO_SLIDE_MS = 6500;

function HeroCarousel({
  heroProducts,
  onAllMobiles,
}: {
  heroProducts: ReturnType<typeof useStore>['products'];
  onAllMobiles: () => void;
}) {
  const nav = useNavigate();
  const prefersReduced = useReducedMotion();
  const canTilt = useCanTilt();
  const [slide, setSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const heroRx = useSpring(my, { stiffness: 170, damping: 24 });
  const heroRy = useSpring(mx, { stiffness: 170, damping: 24 });

  const slides = useMemo(() => {
    const gradients = [
      `linear-gradient(135deg, ${C.primary} 0%, ${C.primarySoft} 52%, #0e6056 100%)`,
      `linear-gradient(135deg, #0c564e 0%, #157065 55%, ${C.primary} 100%)`,
      `linear-gradient(135deg, ${C.primarySoft} 0%, ${C.primary} 56%, #09453e 100%)`,
    ];
    const items = heroProducts.slice(0, 3);
    if (items.length === 0) {
      return [
        {
          id: 'flagship-default',
          productId: undefined as string | undefined,
          eyebrow: 'FEATURED FLAGSHIP',
          brand: 'Sastikaa Mobiles',
          title: '5G Flagship Smartphones',
          priceText: 'Unbeatable Store Offers',
          mrpText: '',
          offPct: 0,
          emiText: '',
          desc: '100% genuine sealed-box smartphones with GST invoice, warranty & express Sivakasi pickup.',
          img: heroBannerImg,
          bg: gradients[0],
        },
      ];
    }
    return items.map((p, idx) => {
      const off = discount(p.price, p.mrp);
      const badgeLabel =
        idx === 0
          ? p.badge || 'FEATURED PICK'
          : off >= 10
            ? `${off}% LIMITED OFFER`
            : 'TRENDING NOW';
      const emiMo = p.emi && p.emi > 0 ? p.emi : 0;
      return {
        id: p.id,
        productId: p.id,
        eyebrow: `${badgeLabel} • ${p.brand.toUpperCase()}`,
        brand: p.brand,
        title: p.name,
        priceText: money(p.price),
        mrpText: p.mrp > p.price ? money(p.mrp) : '',
        offPct: off,
        emiText: emiMo > 0 ? `EMI from ${money(emiMo)}/mo` : '',
        desc:
          p.description?.trim() ||
          `Genuine sealed ${p.brand} device with official warranty & expert setup in Sivakasi.`,
        img: p.image || heroBannerImg,
        bg: gradients[idx % gradients.length],
      };
    });
  }, [heroProducts]);

  const activeIndex = slide % slides.length;
  const current = slides[activeIndex];

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const t = window.setInterval(() => {
      setSlide((s) => (s + 1) % slides.length);
    }, HERO_SLIDE_MS);
    return () => window.clearInterval(t);
  }, [slides.length, isPaused, activeIndex]);

  const goToSlide = (idx: number) => {
    setSlide((idx + slides.length) % slides.length);
    setIsPaused(true);
  };

  const ambientParticles = [
    { top: '14%', left: '10%', size: 5, dur: 6.5, delay: 0 },
    { top: '70%', left: '16%', size: 4, dur: 7.5, delay: 1.1 },
    { top: '20%', left: '52%', size: 6, dur: 8.2, delay: 0.5 },
    { top: '64%', left: '60%', size: 4, dur: 6.8, delay: 1.8 },
    { top: '24%', left: '86%', size: 5, dur: 7.4, delay: 0.9 },
    { top: '74%', left: '82%', size: 4, dur: 6.2, delay: 1.5 },
  ];

  return (
    <section
      className="hero-wrapper"
      aria-label="Featured smartphone promotions"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        mx.set(0);
        my.set(0);
      }}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onMouseMove={(e) => {
        if (!canTilt) return;
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 12);
        my.set(-((e.clientY - rect.top) / rect.height - 0.5) * 9);
      }}
      onTouchStart={(e) => {
        const touch = e.touches[0];
        if (touch) setTouchStart({ x: touch.clientX, y: touch.clientY });
        setIsPaused(true);
      }}
      onTouchEnd={(e) => {
        if (!touchStart || slides.length <= 1) return;
        const touch = e.changedTouches[0];
        if (touch) {
          const dx = touch.clientX - touchStart.x;
          const dy = touch.clientY - touchStart.y;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
            goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
          }
        }
        setTouchStart(null);
      }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        color: '#fff',
        background: current.bg,
        boxShadow: '0 14px 34px rgba(11,74,67,0.18)',
        transition: 'background .5s ease',
      }}
    >
      {/* Subtle luminous radial glow & floating particles */}
      {!prefersReduced && (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.52, 0.35] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              right: '-6%',
              top: '-20%',
              width: 380,
              height: 380,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(246,196,69,0.28) 0%, rgba(255,255,255,0.08) 45%, transparent 72%)',
              filter: 'blur(22px)',
            }}
          />
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.22, 0.36, 0.22] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              left: '-10%',
              bottom: '-24%',
              width: 300,
              height: 300,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.18) 0%, transparent 70%)',
              filter: 'blur(20px)',
            }}
          />
          {ambientParticles.map((pt, idx) => (
            <motion.span
              key={idx}
              animate={{ y: [-7, 7, -7], opacity: [0.2, 0.58, 0.2] }}
              transition={{ duration: pt.dur, delay: pt.delay, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                top: pt.top,
                left: pt.left,
                width: pt.size,
                height: pt.size,
                borderRadius: '50%',
                background: idx % 2 === 0 ? C.accent : '#ffffff',
                boxShadow: idx % 2 === 0 ? `0 0 8px ${C.accent}` : '0 0 6px rgba(255,255,255,0.45)',
              }}
            />
          ))}
        </div>
      )}

      <div className="croma-container hero-stage-grid" style={{ position: 'relative', zIndex: 2 }}>
        {/* Product Copy Stage (Right on Desktop left column, below phone on mobile) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="hero-stage-copy"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}
          >
            {/* Small Elegant Featured Badge */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.03 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 11px',
                borderRadius: 99,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(246,196,69,0.45)',
                color: C.accent,
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 0.9,
                marginBottom: 8,
                backdropFilter: 'blur(6px)',
              }}
            >
              <Icon name="zap" size={11} color={C.accent} />
              <span>{current.eyebrow}</span>
            </motion.div>

            {/* Bold Prominent Product Name */}
            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
              style={{
                margin: 0,
                fontSize: 'clamp(22px, 3.2vw, 40px)',
                lineHeight: 1.12,
                fontWeight: 900,
                letterSpacing: -0.6,
                color: '#ffffff',
                maxWidth: 560,
              }}
            >
              {current.title}
            </motion.h1>

            {/* Highlighted Offer Price Row */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.12 }}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 10,
                flexWrap: 'wrap',
                justifyContent: 'inherit',
                marginTop: 8,
              }}
            >
              <span
                style={{
                  fontSize: 'clamp(22px, 2.7vw, 32px)',
                  fontWeight: 900,
                  letterSpacing: -0.5,
                  color: C.accent,
                  lineHeight: 1.1,
                }}
              >
                {current.priceText}
              </span>
              {current.mrpText && (
                <span
                  style={{
                    fontSize: 14,
                    color: 'rgba(255,255,255,0.72)',
                    textDecoration: 'line-through',
                    fontWeight: 600,
                  }}
                >
                  {current.mrpText}
                </span>
              )}
              {current.offPct > 0 && (
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: C.accent,
                    color: C.primaryDark,
                    fontSize: 11,
                    fontWeight: 900,
                  }}
                >
                  {current.offPct}% OFF
                </span>
              )}
              {current.emiText && (
                <span
                  style={{
                    fontSize: 11.5,
                    color: '#e2f5f1',
                    fontWeight: 700,
                  }}
                >
                  • {current.emiText}
                </span>
              )}
            </motion.div>

            {/* Short Supporting Description */}
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.16 }}
              style={{
                margin: '8px 0 14px',
                fontSize: 'clamp(12.5px, 1.3vw, 14.5px)',
                color: 'rgba(255,255,255,0.9)',
                lineHeight: 1.45,
                maxWidth: 500,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {current.desc}
            </motion.p>

            {/* Touch-Friendly Primary & Secondary CTAs */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.2 }}
              style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'inherit' }}
            >
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2, boxShadow: '0 10px 22px rgba(6,51,46,0.28)' }}
                whileTap={{ scale: 0.96 }}
                onClick={() => (current.productId ? nav(`/product/${current.productId}`) : onAllMobiles())}
                style={{
                  minHeight: 44,
                  padding: '10px 22px',
                  borderRadius: 12,
                  background: C.accent,
                  color: C.primaryDark,
                  fontWeight: 900,
                  fontSize: 13.5,
                  boxShadow: '0 6px 16px rgba(6,51,46,0.2)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>Shop Now</span>
                <Icon name="right" size={15} color={C.primaryDark} />
              </motion.button>
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2, backgroundColor: 'rgba(255,255,255,0.22)' }}
                whileTap={{ scale: 0.96 }}
                onClick={onAllMobiles}
                style={{
                  minHeight: 44,
                  padding: '10px 18px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.14)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 13,
                  border: '1px solid rgba(255,255,255,0.36)',
                }}
              >
                View All Smartphones
              </motion.button>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Clean Large Floating 3D Smartphone Render Stage */}
        <div
          className="hero-stage-visual"
          onClick={() => (current.productId ? nav(`/product/${current.productId}`) : onAllMobiles())}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            cursor: 'pointer',
            perspective: 1100,
          }}
        >
          <motion.div
            style={{
              rotateX: canTilt ? heroRx : 0,
              rotateY: canTilt ? heroRy : 0,
              transformStyle: 'preserve-3d',
              width: '100%',
              maxWidth: 340,
              height: 'clamp(195px, 28vw, 310px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {/* Soft Studio Halo behind Smartphone (no dark overlay) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                width: '78%',
                height: '78%',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.26) 0%, rgba(246,196,69,0.2) 48%, transparent 74%)',
                filter: 'blur(14px)',
                pointerEvents: 'none',
              }}
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.9, y: 14, rotateY: -8 }}
                animate={
                  prefersReduced
                    ? { opacity: 1, scale: 1 }
                    : {
                        opacity: 1,
                        scale: 1,
                        y: [-6, 6, -6],
                        rotateY: [-6, 6, -6],
                        rotateX: [2, -2, 2],
                      }
                }
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.92, y: -10 }}
                transition={
                  prefersReduced
                    ? { duration: 0.2 }
                    : {
                        opacity: { duration: 0.36 },
                        scale: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
                        y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
                        rotateY: { duration: 8.5, repeat: Infinity, ease: 'easeInOut' },
                        rotateX: { duration: 7.2, repeat: Infinity, ease: 'easeInOut' },
                      }
                }
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                  padding: 6,
                }}
              >
                <img
                  src={current.img}
                  alt={current.title}
                  style={{
                    maxWidth: '92%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    borderRadius: 18,
                    filter: 'drop-shadow(0 18px 26px rgba(4,36,32,0.34))',
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Soft Depth Floor Shadow */}
          {!prefersReduced && (
            <motion.div
              aria-hidden="true"
              animate={{ scale: [0.88, 1.04, 0.88], opacity: [0.26, 0.42, 0.26] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: 148,
                height: 12,
                borderRadius: '50%',
                background: 'radial-gradient(ellipse, rgba(4,36,32,0.45) 0%, transparent 72%)',
                marginTop: -4,
              }}
            />
          )}
        </div>
      </div>

      {/* Carousel Controls & Animated Progress Indicators */}
      {slides.length > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            paddingBottom: 12,
            position: 'relative',
            zIndex: 4,
          }}
        >
          <button
            type="button"
            onClick={() => goToSlide(activeIndex - 1)}
            aria-label="Previous slide"
            className="tap"
            style={{
              width: 34,
              height: 34,
              borderRadius: 99,
              background: 'rgba(255,255,255,0.18)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Icon name="left" size={15} />
          </button>

          <div style={{ display: 'flex', gap: 7, alignItems: 'center' }} role="tablist" aria-label="Hero slide indicators">
            {slides.map((sl, idx) => {
              const active = activeIndex === idx;
              return (
                <button
                  key={sl.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goToSlide(idx)}
                  aria-label={`Slide ${idx + 1}: ${sl.title}`}
                  style={{
                    width: active ? 42 : 10,
                    height: 8,
                    borderRadius: 99,
                    background: 'rgba(255,255,255,0.28)',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'width .25s ease',
                  }}
                >
                  {active && (
                    <motion.span
                      key={`${sl.id}-${isPaused ? 'paused' : 'run'}`}
                      initial={prefersReduced || isPaused ? { scaleX: 1 } : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        prefersReduced || isPaused
                          ? { duration: 0.15 }
                          : { duration: HERO_SLIDE_MS / 1000, ease: 'linear' }
                      }
                      style={{
                        position: 'absolute',
                        inset: 0,
                        transformOrigin: 'left center',
                        background: C.accent,
                        borderRadius: 99,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToSlide(activeIndex + 1)}
            aria-label="Next slide"
            className="tap"
            style={{
              width: 34,
              height: 34,
              borderRadius: 99,
              background: 'rgba(255,255,255,0.18)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Icon name="right" size={15} />
          </button>
        </div>
      )}
    </section>
  );
}

/* ----------------------------- TRUST BENEFITS STRIP ----------------------------- */

function TrustBenefitsStrip() {
  const items: { icon: IconName; title: string; sub: string }[] = [
    { icon: 'shield', title: '100% GSTIN Tax Invoice', sub: 'Official brand warranty & GST billing' },
    { icon: 'clock', title: 'Same-Day Pickup', sub: 'Order online & collect in Sivakasi today' },
    { icon: 'refresh', title: 'Free Data Migration', sub: 'Safe setup & backup transfer in store' },
  ];

  return (
    <section aria-label="Store trust benefits" style={{ paddingTop: 10 }}>
      <div className="trust-strip-grid">
        {items.map((item) => (
          <div
            key={item.title}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              padding: '11px 14px',
              borderRadius: 14,
              background: C.white,
              border: `1px solid ${C.border}`,
              boxShadow: '0 4px 14px rgba(11,74,67,0.04)',
              minWidth: 0,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: C.tint,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name={item.icon} size={18} color={C.primary} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: C.text, lineHeight: 1.25 }}>{item.title}</div>
              <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2, lineHeight: 1.3 }}>{item.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- CATEGORIES -------------------------------- */

function CategoriesSection({ counts }: { counts: { phones: number; gear: number; appliances: number; deals: number } }) {
  const nav = useNavigate();
  const cats: { icon: IconName; title: string; sub: string; to: string; count?: number; tintBg: string }[] = [
    { icon: 'phone', title: '5G Smartphones', sub: 'Android & Flagships', to: '/mobiles?type=smartphones', count: counts.phones, tintBg: '#e4f3ef' },
    { icon: 'award', title: 'Apple iPhones', sub: 'Genuine Warranty', to: '/mobiles?type=iphones', tintBg: '#eef2ff' },
    { icon: 'headphones', title: 'Audio & Gear', sub: 'Earbuds & Chargers', to: '/accessories', count: counts.gear, tintBg: '#fff7ed' },
    { icon: 'tv', title: 'Home Appliances', sub: 'Smart TVs, ACs, Washers', to: '/appliances', count: counts.appliances, tintBg: '#ecfdf5' },
    { icon: 'tag', title: 'Special Offers', sub: 'Top Price Drops', to: '/mobiles?deals=1', count: counts.deals, tintBg: '#fef2f2' },
    { icon: 'tool', title: 'Care & Repair', sub: 'Same-Day Service', to: '/services', tintBg: '#fefce8' },
  ];

  return (
    <section style={{ padding: '12px 0 0' }}>
      <SectionHead badge="SHOP BY DEPARTMENT" title="Shop by Categories" sub="Explore genuine smartphones, accessories, home electronics & repair services" />
      <StaggerGrid className="categories-grid">
        {cats.map((c) => (
          <StaggerItem key={c.title} style={{ display: 'flex', height: '100%' }}>
            <Tilt3DCard maxTilt={5} style={{ width: '100%', height: '100%' }}>
              <motion.div
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="category-box-card"
                onClick={() => nav(c.to)}
                style={{
                  background: '#fff',
                  borderRadius: 14,
                  border: `1px solid ${C.border}`,
                  padding: '16px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  textAlign: 'center',
                  width: '100%',
                  height: '100%',
                  boxSizing: 'border-box',
                  boxShadow: '0 2px 10px rgba(11,74,67,0.04)',
                }}
              >
                <motion.div
                  className="category-icon-box"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.22 }}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: c.tintBg,
                    color: C.primary,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    marginBottom: 10,
                  }}
                >
                  <Icon name={c.icon} size={22} />
                </motion.div>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: C.text, lineHeight: 1.25 }}>{c.title}</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 3, lineHeight: 1.3 }}>{c.sub}</div>
                <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                  <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 800, color: C.primary, background: C.tint2, padding: '3px 9px', borderRadius: 99 }}>
                    {c.count !== undefined && c.count > 0 ? `${c.count} items` : 'Explore →'}
                  </span>
                </div>
              </motion.div>
            </Tilt3DCard>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}

/* ------------------------------- EMPTY BANNER ------------------------------- */

function EmptySectionBanner({
  icon,
  title,
  sub,
  cta,
  onCta,
}: {
  icon: IconName;
  title: string;
  sub: string;
  cta: string;
  onCta: () => void;
}) {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 14,
        border: `1px solid ${C.border}`,
        padding: '24px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: C.tint, color: C.primary, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <Icon name={icon} size={22} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>{title}</div>
          <div style={{ fontSize: 12.5, color: C.muted, marginTop: 2 }}>{sub}</div>
        </div>
      </div>
      <Btn variant="light" onClick={onCta} style={{ minHeight: 40, padding: '8px 18px', fontSize: 13 }}>
        {cta} <Icon name="right" size={14} />
      </Btn>
    </div>
  );
}

/* -------------------------------- FLASH DEAL ------------------------------- */

function FlashDeal({ deal, onAdd }: { deal: FlashDealConfig; onAdd: (id: string) => void }) {
  const { d, h, hh, m, s, days, isExpired } = useCountdown(deal.endTime || '');
  const nav = useNavigate();

  if (isExpired || !deal.endTime) return null;
  const targetTime = new Date(deal.endTime).getTime();
  if (isNaN(targetTime) || targetTime <= Date.now()) return null;

  return (
    <section
      className="flash-deal-box"
      style={{
        margin: '32px 0 0',
        padding: '24px 26px',
        borderRadius: 18,
        background: `linear-gradient(155deg, ${C.tint}, #ffffff)`,
        border: `1.5px solid ${C.border}`,
        boxShadow: '0 6px 22px rgba(11,74,67,0.06)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: C.danger, display: 'grid', placeItems: 'center' }}>
            <Icon name="zap" size={20} color="#fff" fill="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 19, color: C.text }}>{deal.title || 'Flash Deal Drop'}</div>
            <div style={{ fontSize: 11.5, color: C.danger, fontWeight: 800 }}>
              {deal.festivalName ? `${deal.festivalName.toUpperCase()} • ` : ''}
              {deal.subtitle || 'LIMITED INVOICE STOCK'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: C.muted, marginRight: 4 }}>ENDS IN:</span>
          {days > 0 && (
            <>
              <span style={{ background: C.primary, color: '#fff', fontWeight: 800, fontSize: 12.5, padding: '5px 8px', borderRadius: 7 }}>
                {d}d
              </span>
              <span style={{ fontWeight: 800, color: C.primary }}>:</span>
            </>
          )}
          <span style={{ background: C.primary, color: '#fff', fontWeight: 800, fontSize: 12.5, padding: '5px 8px', borderRadius: 7 }}>
            {days > 0 ? hh : h}
          </span>
          <span style={{ fontWeight: 800, color: C.primary }}>:</span>
          <span style={{ background: C.primary, color: '#fff', fontWeight: 800, fontSize: 12.5, padding: '5px 8px', borderRadius: 7 }}>
            {m}
          </span>
          <span style={{ fontWeight: 800, color: C.primary }}>:</span>
          <span style={{ background: C.danger, color: '#fff', fontWeight: 800, fontSize: 12.5, padding: '5px 8px', borderRadius: 7 }}>
            {s}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 16 }}>
        {deal.items.map((p) => (
          <div
            key={p.id}
            className="lift"
            style={{
              background: '#fff',
              borderRadius: 14,
              padding: 14,
              border: `1px solid ${C.border}`,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {p.badge && (
              <span style={{ position: 'absolute', top: 12, left: 12, background: C.danger, color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 9px', borderRadius: 6, zIndex: 2 }}>
                {p.badge}
              </span>
            )}
            <div
              onClick={() => nav(`/product/${p.id}`)}
              style={{ cursor: 'pointer', height: 150, borderRadius: 10, background: '#f7faf9', display: 'grid', placeItems: 'center', overflow: 'hidden' }}
            >
              <ProductArt category={p.category} color={p.color} size={120} image={p.image} alt={p.name} />
            </div>
            <div onClick={() => nav(`/product/${p.id}`)} style={{ fontSize: 13.5, fontWeight: 800, margin: '10px 0 4px', minHeight: 36, lineHeight: 1.3, cursor: 'pointer' }}>
              {p.name}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
              <b style={{ fontSize: 17 }}>{money(p.price)}</b>
              <span style={{ fontSize: 11.5, color: C.success, fontWeight: 800 }}>{discount(p.price, p.mrp)}% off</span>
              <span style={{ fontSize: 11, color: C.muted, textDecoration: 'line-through' }}>{money(p.mrp)}</span>
            </div>
            <div style={{ margin: '8px 0 5px', fontSize: 11, color: C.muted, fontWeight: 700 }}>
              {p.claimedPct || 65}% claimed • {p.stock} left
            </div>
            <FillBar pct={p.claimedPct || 65} color={`linear-gradient(90deg, ${C.accent}, ${C.danger})`} bg={C.tint} />
            <Btn
              full
              variant="primary"
              onClick={(e) => {
                e.stopPropagation();
                onAdd(p.id);
              }}
              style={{ marginTop: 12, padding: '10px 0', fontSize: 12.5, borderRadius: 10 }}
            >
              Claim Flash Offer
            </Btn>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------- STATS ---------------------------------- */

function StatsBand({ totalCount }: { totalCount: number }) {
  const stats: { v: number; suf: string; label: string; dec?: number }[] = [
    { v: 12, suf: '+', label: 'Years of trust in Sivakasi' },
    { v: Math.max(totalCount, 1), suf: ' Models', label: 'Verified inventory ready' },
    { v: 4.9, suf: ' / 5', label: 'Customer satisfaction', dec: 1 },
    { v: 100, suf: '%', label: 'Official GST tax invoices' },
  ];
  return (
    <section
      className="stats-band-box"
      style={{
        margin: '36px 0 0',
        padding: '28px 24px',
        borderRadius: 18,
        background: `linear-gradient(135deg, ${C.primary}, ${C.primaryDark})`,
        color: '#fff',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 18,
        boxShadow: '0 10px 28px rgba(11,74,67,0.14)',
      }}
    >
      {stats.map((s) => (
        <div key={s.label} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 900, color: C.accent, letterSpacing: -0.8 }}>
            <CountUp to={s.v} suffix={s.suf} decimals={s.dec ?? 0} />
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,.82)', fontWeight: 600, marginTop: 3 }}>{s.label}</div>
        </div>
      ))}
    </section>
  );
}

/* --------------------------------- SPOTLIGHT -------------------------------- */

function Spotlight({ onBuy }: { onBuy: (id: string) => void }) {
  const { products } = useStore();
  const p = useMemo(
    () =>
      products.find(
        (prod) =>
          prod.badge?.toLowerCase().includes('top') ||
          prod.badge?.toLowerCase().includes('deal') ||
          prod.badge?.toLowerCase().includes('recommend'),
      ) || products[0],
    [products],
  );
  if (!p) return null;
  const highlightSpecs = p.specs?.slice(0, 4) || ['5G Enabled', 'Manufacturer Warranty', 'Genuine Sealed Box', 'Fast Express Delivery'];

  return (
    <section style={{ padding: '36px 0 0' }}>
      <div
        className="spotlight-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 18,
          background: `linear-gradient(140deg, ${C.primaryDark}, ${C.primarySoft})`,
          color: '#fff',
          padding: '28px 34px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          alignItems: 'center',
          gap: 28,
          boxShadow: '0 12px 32px rgba(6,51,46,0.18)',
        }}
      >
        <div>
          <Pill tone="accent">★ TOP STORE RECOMMENDATION</Pill>
          <h3 style={{ margin: '12px 0 8px', fontSize: 'clamp(22px, 2.8vw, 30px)', fontWeight: 900, letterSpacing: -0.5 }}>
            {p.name}
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'rgba(255,255,255,0.86)', lineHeight: 1.55 }}>
            {p.description}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 18 }}>
            {highlightSpecs.map((t) => (
              <span key={t} style={{ fontSize: 11.5, fontWeight: 700, padding: '5px 12px', borderRadius: 99, background: 'rgba(255,255,255,.14)' }}>
                ✓ {t}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: C.accent }}>{money(p.price)}</div>
            {p.mrp > p.price && (
              <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', textDecoration: 'line-through' }}>{money(p.mrp)}</div>
            )}
            <div style={{ fontSize: 12.5, fontWeight: 800, color: '#4ade80' }}>
              {p.stock > 0 ? `${p.stock} units in stock` : 'Check availability'}
            </div>
          </div>
          <Btn variant="accent" onClick={() => onBuy(p.id)} style={{ padding: '12px 26px', fontSize: 14, fontWeight: 800, borderRadius: 10 }}>
            View Details &amp; Buy <Icon name="right" size={16} />
          </Btn>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <ParallaxLayer offset={18}>
            <div style={{ filter: 'drop-shadow(0 18px 28px rgba(0,0,0,.4))' }}>
              <ProductArt category={p.category} color={p.color} size={230} image={p.image} alt={p.name} />
            </div>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- CARE SERVICES ------------------------------ */

function CareServices({ onOpen }: { onOpen: () => void }) {
  const items: { icon: IconName; title: string; sub: string }[] = [
    { icon: 'phone', title: 'Same-day Screen Repair', sub: 'Original OEM display with warranty coverage' },
    { icon: 'refresh', title: 'Safe Data Transfer', sub: 'WhatsApp chats, photos and contacts safely migrated' },
    { icon: 'shield', title: 'Brand Warranty Guidance', sub: 'Full assistance at authorized service centers' },
    { icon: 'truck', title: 'Doorstep Service Pickup', sub: 'Express collection across Sivakasi and Sithurajapuram' },
  ];
  return (
    <section style={{ padding: '36px 0 0' }}>
      <SectionHead badge="REPAIR & SUPPORT" title="Sastikaa Care & Repair Desk" sub="Certified technician support beyond smartphone sales" action="Book Service" onAction={onOpen} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
        {items.map((it) => (
          <div
            key={it.title}
            className="lift"
            onClick={onOpen}
            style={{
              background: '#fff',
              borderRadius: 14,
              border: `1px solid ${C.border}`,
              padding: '18px 16px',
              display: 'flex',
              gap: 14,
              alignItems: 'flex-start',
              cursor: 'pointer',
            }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 10, background: C.tint, color: C.primary, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon name={it.icon} size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: C.text }}>{it.title}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 4, lineHeight: 1.5 }}>{it.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------- TRUST SHIELD ------------------------------- */

function TrustShield() {
  const points = [
    { icon: 'shield', t: '100% Brand Sealed', s: 'Every smartphone is genuine with unopened manufacturer seal and barcode.' },
    { icon: 'award', t: 'Tax Invoice with GST', s: 'Official bill with GSTIN: 33BQTPJ5275L1Z6 for company warranty claim.' },
    { icon: 'lock', t: 'Safe & Secure Pay', s: 'UPI, Credit Cards, Net Banking & Cash on Delivery supported.' },
    { icon: 'check', t: 'Local Showroom Support', s: 'Walk into our Sithurajapuram, Sivakasi showroom for any support.' },
  ];
  return (
    <section
      className="trust-shield-card"
      style={{
        margin: '36px 0 0',
        padding: '28px 26px',
        borderRadius: 18,
        background: '#fff',
        border: `1px solid ${C.border}`,
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 24px' }}>
        <Pill tone="accent">THE SASTIKAA PROMISE</Pill>
        <h2 style={{ fontSize: 'clamp(19px, 2.4vw, 24px)', fontWeight: 900, margin: '8px 0 5px', color: C.primary }}>
          Why Sivakasi Chooses Sastikaa Mobiles
        </h2>
        <p style={{ margin: 0, fontSize: 13, color: C.muted }}>
          Authentic technology, transparent pricing, and reliable after-sales care.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
        {points.map((p) => (
          <div key={p.t} style={{ display: 'flex', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: C.tint, color: C.primary, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon name={p.icon as IconName} size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14, color: C.text }}>{p.t}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 3, lineHeight: 1.5 }}>{p.s}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------- TESTIMONIALS ------------------------------- */

function Testimonials() {
  return (
    <section style={{ padding: '36px 0 0' }}>
      <SectionHead badge="CUSTOMER STORIES" title="Verified Buyer Feedback" sub="Real experiences from shoppers across Sivakasi and Sithurajapuram" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
        {TESTIMONIALS.map((t) => (
          <div
            key={t.name}
            style={{
              background: '#fff',
              borderRadius: 14,
              border: `1px solid ${C.border}`,
              padding: '18px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <Stars value={5} size={13} />
              <p style={{ fontSize: 13, lineHeight: 1.55, color: C.text, margin: '10px 0 14px' }}>
                "{t.text}"
              </p>
            </div>
            <div style={{ borderTop: `1px solid ${C.tint2}`, paddingTop: 10 }}>
              <div style={{ fontWeight: 800, fontSize: 13.5, color: C.primary }}>{t.name}</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{t.meta}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
