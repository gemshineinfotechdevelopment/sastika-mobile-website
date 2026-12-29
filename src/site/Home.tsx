import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getUniqueProductBrands, TESTIMONIALS } from '../data';
import { C, discount, money } from '../theme';
import { useStore } from '../store';
import { isSmartphone, isIPhone, isAccessory, isAppliance } from '../categoryUtils';
import Icon, { type IconName } from '../components/Icon';
import ProductArt from '../components/ProductArt';
import { CountUp, FillBar, Marquee, ParallaxLayer, StaggerGrid, StaggerItem, Tilt3DCard, useCountdown } from '../components/anim';
import { Btn, Pill, ProductGridSkeleton, SectionHead, Stars } from './ui';
import ProductCard from './ProductCard';
import type { FlashDealConfig } from '../types';
import smartLivingBannerImg from '../assets/smart-living-banner.png';

export default function Home() {
  const nav = useNavigate();
  const { products, productsLoading, addToCart, flashDeal, recentlyViewed, clearRecentlyViewed, settings } = useStore();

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

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 5),
    [recentlyViewed, products],
  );

  const heroBanners = useMemo(() => {
    const raw = Array.isArray(settings?.heroBanners)
      ? settings.heroBanners.filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
      : [];
    return raw.length > 0 ? raw : [smartLivingBannerImg];
  }, [settings?.heroBanners]);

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
      {/* Smart Living / Admin Configured Main Banner(s) (Desktop & Mobile) */}
      <HeroBannerSection banners={heroBanners} onExplore={() => nav('/mobiles')} />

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

/* -------------------------------- HERO BANNER -------------------------------- */

function HeroBannerSection({ banners, onExplore }: { banners: string[]; onExplore: () => void }) {
  const [idx, setIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [fitByIndex, setFitByIndex] = useState<Record<number, 'cover' | 'contain'>>({});
  const safeIdx = banners.length > 0 ? idx % banners.length : 0;

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % banners.length);
    }, 3000);
    return () => window.clearInterval(t);
  }, [banners.length]);

  const currentSrc = banners[safeIdx] || smartLivingBannerImg;
  const fitMode = fitByIndex[safeIdx] ?? 'cover';

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (!naturalWidth || !naturalHeight) return;
    const ratio = naturalWidth / naturalHeight;
    // Widescreen banners (>= 1.45 aspect & decent resolution) fill edge-to-edge;
    // square, portrait, or low-res images use contain + blurred ambient backdrop so nothing clips or pixelates.
    const nextFit: 'cover' | 'contain' = ratio >= 1.45 && naturalWidth >= 600 ? 'cover' : 'contain';
    setFitByIndex((prev) => (prev[safeIdx] === nextFit ? prev : { ...prev, [safeIdx]: nextFit }));
  };

  return (
    <section
      className="hero-wrapper"
      aria-label="Homepage main promotional banner"
      role="link"
      tabIndex={0}
      onClick={onExplore}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onExplore();
        }
      }}
      onTouchStart={(e) => {
        if (e.touches[0]) setTouchStartX(e.touches[0].clientX);
      }}
      onTouchEnd={(e) => {
        if (touchStartX === null || banners.length <= 1) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        if (dx > 40) setIdx((prev) => (prev - 1 + banners.length) % banners.length);
        else if (dx < -40) setIdx((prev) => (prev + 1) % banners.length);
        setTouchStartX(null);
      }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        background: '#06332e',
        boxShadow: '0 14px 34px rgba(11,74,67,0.18)',
      }}
    >
      {/* Ambient blurred fill when a custom non-widescreen image uses object-fit: contain */}
      {fitMode === 'contain' && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: -24,
            backgroundImage: `url("${currentSrc}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(24px) brightness(0.45)',
            transform: 'scale(1.08)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.img
          key={`${safeIdx}-${currentSrc.slice(0, 48)}`}
          className="hero-banner-img"
          src={currentSrc}
          alt={`Sastikaa Mobiles promotional banner ${safeIdx + 1}`}
          loading="eager"
          decoding="sync"
          onLoad={handleImageLoad}
          initial={banners.length > 1 ? { opacity: 0.35 } : false}
          animate={{ opacity: 1 }}
          exit={banners.length > 1 ? { opacity: 0.35 } : undefined}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: fitMode,
            objectPosition: 'center',
            display: 'block',
            position: 'relative',
            zIndex: 1,
          }}
        />
      </AnimatePresence>

      {banners.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous banner"
            onClick={(e) => {
              e.stopPropagation();
              setIdx((prev) => (prev - 1 + banners.length) % banners.length);
            }}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 36,
              height: 36,
              borderRadius: 99,
              background: 'rgba(6, 51, 46, 0.65)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              border: '1px solid rgba(255,255,255,0.28)',
              zIndex: 4,
            }}
          >
            <Icon name="left" size={16} />
          </button>

          <button
            type="button"
            aria-label="Next banner"
            onClick={(e) => {
              e.stopPropagation();
              setIdx((prev) => (prev + 1) % banners.length);
            }}
            style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 36,
              height: 36,
              borderRadius: 99,
              background: 'rgba(6, 51, 46, 0.65)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              border: '1px solid rgba(255,255,255,0.28)',
              zIndex: 4,
            }}
          >
            <Icon name="right" size={16} />
          </button>

          <div
            style={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 7,
              padding: '5px 10px',
              borderRadius: 99,
              background: 'rgba(6, 51, 46, 0.55)',
              backdropFilter: 'blur(6px)',
              zIndex: 4,
            }}
          >
            {banners.map((_, bIdx) => (
              <button
                key={bIdx}
                type="button"
                aria-label={`Show banner ${bIdx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx(bIdx);
                }}
                style={{
                  width: safeIdx === bIdx ? 22 : 8,
                  height: 8,
                  borderRadius: 99,
                  background: safeIdx === bIdx ? C.accent : 'rgba(255,255,255,0.45)',
                  transition: 'all .25s ease',
                }}
              />
            ))}
          </div>
        </>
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
    <section style={{ padding: '32px 0 0' }}>
      <div
        className="spotlight-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 18,
          background: `linear-gradient(140deg, ${C.primaryDark}, ${C.primarySoft})`,
          color: '#fff',
          maxWidth: 860,
          margin: '0 auto',
          padding: '22px 28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          alignItems: 'center',
          gap: 20,
          boxShadow: '0 12px 32px rgba(6,51,46,0.18)',
        }}
      >
        <div>
          <Pill tone="accent">★ TOP STORE RECOMMENDATION</Pill>
          <h3 style={{ margin: '10px 0 6px', fontSize: 'clamp(20px, 2.4vw, 26px)', fontWeight: 900, letterSpacing: -0.5 }}>
            {p.name}
          </h3>
          <p style={{ margin: '0 0 12px', fontSize: 13, color: 'rgba(255,255,255,0.86)', lineHeight: 1.5 }}>
            {p.description}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
            {highlightSpecs.map((t) => (
              <span key={t} style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 99, background: 'rgba(255,255,255,.14)' }}>
                ✓ {t}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: C.accent }}>{money(p.price)}</div>
            {p.mrp > p.price && (
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', textDecoration: 'line-through' }}>{money(p.mrp)}</div>
            )}
            <div style={{ fontSize: 12, fontWeight: 800, color: '#4ade80' }}>
              {p.stock > 0 ? `${p.stock} units in stock` : 'Check availability'}
            </div>
          </div>
          <Btn variant="accent" onClick={() => onBuy(p.id)} style={{ padding: '10px 22px', fontSize: 13.5, fontWeight: 800, borderRadius: 10 }}>
            View Details &amp; Buy <Icon name="right" size={16} />
          </Btn>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <ParallaxLayer offset={18}>
            <div style={{ background: '#fff', borderRadius: 14, padding: 12, boxShadow: '0 14px 28px rgba(0,0,0,.28)' }}>
              <ProductArt category={p.category} color={p.color} size={185} image={p.image} alt={p.name} />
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
