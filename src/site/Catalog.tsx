import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getUniqueProductBrands } from '../data';
import { C, discount } from '../theme';
import { useStore } from '../store';
import { isSmartphone, isIPhone, isAccessory } from '../categoryUtils';
import Icon from '../components/Icon';
import { StaggerGrid, StaggerItem } from '../components/anim';
import ProductCard from './ProductCard';
import { Pill, ProductGridSkeleton } from './ui';

type Sort = 'popular' | 'low' | 'high' | 'rating' | 'discount';
type Budget = 'all' | 'under15k' | '15k-30k' | 'above30k';

export default function Catalog({ kind }: { kind: 'phones' | 'accessories' }) {
  const { products, productsLoading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlBrand = searchParams.get('brand') || '';
  const urlQuery = searchParams.get('q') || '';
  const urlType = searchParams.get('type') || 'all';
  const urlDeals = searchParams.get('deals') === '1';

  const [q, setQ] = useState(urlQuery);
  const [brand, setBrand] = useState(urlBrand || 'All');
  const [phoneType, setPhoneType] = useState<'all' | 'smartphones' | 'iphones'>(
    urlType === 'smartphones' || urlType === 'iphones' ? urlType : 'all',
  );
  const [dealsOnly, setDealsOnly] = useState(urlDeals);
  const [budget, setBudget] = useState<Budget>('all');
  const [sort, setSort] = useState<Sort>(urlDeals ? 'discount' : 'popular');
  const [limit, setLimit] = useState(16);

  useEffect(() => {
    setBrand(urlBrand || 'All');
  }, [urlBrand]);

  useEffect(() => {
    setQ(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setPhoneType(urlType === 'smartphones' || urlType === 'iphones' ? urlType : 'all');
  }, [urlType]);

  useEffect(() => {
    setDealsOnly(urlDeals);
    if (urlDeals) setSort('discount');
  }, [urlDeals]);

  const base = useMemo(
    () =>
      products.filter((p) => {
        if (dealsOnly || q.trim() || urlBrand) {
          // Allow deals, global search & Popular Brand selection across all store products (phones, accessories, appliances)
          if (kind === 'phones' && (dealsOnly || urlQuery || urlBrand)) return true;
        }
        if (kind === 'phones') {
          if (phoneType === 'smartphones') return isSmartphone(p.category, p.brand);
          if (phoneType === 'iphones') return isIPhone(p.category, p.brand);
          return isSmartphone(p.category, p.brand) || isIPhone(p.category, p.brand);
        }
        return isAccessory(p.category);
      }),
    [products, kind, phoneType, dealsOnly, q, urlQuery, urlBrand],
  );

  const brands = useMemo(() => ['All', ...getUniqueProductBrands(base)], [base]);

  const list = useMemo(() => {
    let l = base.filter((p) => {
      const matchBrand = brand === 'All' || p.brand.toLowerCase() === brand.toLowerCase();
      const text = `${p.name} ${p.brand} ${p.description || ''} ${p.subCategory || ''}`.toLowerCase();
      const matchQuery = !q.trim() || text.includes(q.trim().toLowerCase());
      const matchDeals = !dealsOnly || discount(p.price, p.mrp) > 0;
      const matchBudget =
        budget === 'all' ||
        (budget === 'under15k' && p.price <= 15000) ||
        (budget === '15k-30k' && p.price > 15000 && p.price <= 30000) ||
        (budget === 'above30k' && p.price > 30000);
      return matchBrand && matchQuery && matchDeals && matchBudget;
    });

    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price);
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price);
    if (sort === 'rating') l = [...l].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    if (sort === 'discount') l = [...l].sort((a, b) => discount(b.price, b.mrp) - discount(a.price, a.mrp));
    if (sort === 'popular') l = [...l].sort((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0));
    return l;
  }, [base, brand, q, dealsOnly, budget, sort]);

  const sorts: { k: Sort; label: string }[] = [
    { k: 'popular', label: 'Popular' },
    { k: 'discount', label: 'Top Offers' },
    { k: 'low', label: 'Price: Low to High' },
    { k: 'high', label: 'Price: High to Low' },
    { k: 'rating', label: 'Top Rated' },
  ];

  const selectBrand = (nextBrand: string) => {
    setBrand(nextBrand);
    if (urlBrand) {
      const next = new URLSearchParams(searchParams);
      if (nextBrand === 'All') next.delete('brand');
      else next.set('brand', nextBrand);
      setSearchParams(next, { replace: true });
    }
  };

  const resetFilters = () => {
    setQ('');
    setBrand('All');
    setPhoneType('all');
    setDealsOnly(false);
    setBudget('all');
    setSort('popular');
    setSearchParams({});
  };

  const pageTitle = dealsOnly
    ? 'Special Offers & Price Drops'
    : urlQuery
    ? `Search Results for "${urlQuery}"`
    : brand !== 'All' && (urlBrand || phoneType === 'all')
    ? `${brand} Products`
    : kind === 'phones'
    ? phoneType === 'smartphones'
      ? '5G Android Smartphones'
      : phoneType === 'iphones'
      ? 'Apple iPhones'
      : 'All Mobiles & 5G Smartphones'
    : 'Original Accessories & Audio';

  return (
    <div className="site-page-container">
      {/* Header Banner */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: 16,
          border: `1px solid ${C.border}`,
          padding: 'clamp(16px, 2.5vw, 24px)',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: C.primarySoft, textTransform: 'uppercase' }}>
            {dealsOnly ? 'SASTIKAA EXCLUSIVE DEALS' : brand !== 'All' && urlBrand ? `BRAND SHOWROOM • ${brand.toUpperCase()}` : kind === 'phones' ? 'SMARTPHONE SHOWROOM' : 'ACCESSORIES & AUDIO'}
          </div>
          <h1 style={{ margin: '4px 0 8px', fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 900, letterSpacing: -0.5, color: C.text }}>
            {pageTitle}
          </h1>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Pill tone="success">{list.length} PRODUCTS</Pill>
            <Pill>100% BRAND ORIGINAL</Pill>
            <Pill tone="accent">OFFICIAL GST BILL</Pill>
          </div>
        </div>

        {/* Inline Catalog Search */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 380 }}>
          <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: C.muted }}>
            <Icon name="search" size={16} />
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={kind === 'phones' ? 'Filter by model, brand, spec...' : 'Filter chargers, earbuds, cases...'}
            style={{
              width: '100%',
              padding: '11px 36px 11px 38px',
              borderRadius: 10,
              border: `1.5px solid ${C.border}`,
              background: C.tint2,
              fontSize: 13.5,
              fontWeight: 500,
            }}
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear filter"
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: C.muted }}
            >
              <Icon name="x" size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Desktop Left Sidebar + Right Product Grid (Collapses cleanly on Mobile) */}
      <div className="catalog-layout-grid">
        {/* Desktop Sidebar Filters */}
        <aside
          className="mobile-hide"
          style={{
            background: '#fff',
            borderRadius: 16,
            border: `1px solid ${C.border}`,
            padding: 18,
            position: 'sticky',
            top: 112,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, paddingBottom: 10, borderBottom: `1px solid ${C.tint2}` }}>
            <span style={{ fontWeight: 900, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="filter" size={15} color={C.primary} /> Filters
            </span>
            <button type="button" onClick={resetFilters} style={{ fontSize: 11.5, fontWeight: 700, color: C.primary }}>
              Reset All
            </button>
          </div>

          {kind === 'phones' && !dealsOnly && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: C.muted, marginBottom: 8, letterSpacing: 0.6 }}>CATEGORY</div>
              <div style={{ display: 'grid', gap: 6 }}>
                {[
                  { id: 'all', label: 'All Mobiles' },
                  { id: 'smartphones', label: 'Smartphones (Android)' },
                  { id: 'iphones', label: 'Apple iPhones' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPhoneType(tab.id as typeof phoneType);
                      selectBrand('All');
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 8,
                      fontSize: 12.5,
                      fontWeight: phoneType === tab.id ? 800 : 600,
                      background: phoneType === tab.id ? C.tint : 'transparent',
                      color: phoneType === tab.id ? C.primary : C.text,
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Brand Filter */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: C.muted, marginBottom: 8, letterSpacing: 0.6 }}>BRAND</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => selectBrand(b)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    background: brand === b ? C.primary : '#fff',
                    color: brand === b ? '#fff' : C.text,
                    border: `1px solid ${brand === b ? C.primary : C.border}`,
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Filter */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: C.muted, marginBottom: 8, letterSpacing: 0.6 }}>BUDGET</div>
            <div style={{ display: 'grid', gap: 6 }}>
              {[
                { k: 'all' as const, label: 'All Budgets' },
                { k: 'under15k' as const, label: 'Under ₹15,000' },
                { k: '15k-30k' as const, label: '₹15,000 – ₹30,000' },
                { k: 'above30k' as const, label: 'Above ₹30,000' },
              ].map((b) => (
                <button
                  key={b.k}
                  type="button"
                  onClick={() => setBudget(b.k)}
                  style={{
                    textAlign: 'left',
                    padding: '7px 10px',
                    borderRadius: 8,
                    fontSize: 12.5,
                    fontWeight: budget === b.k ? 800 : 600,
                    background: budget === b.k ? C.tint : 'transparent',
                    color: budget === b.k ? C.primary : C.text,
                  }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Deals Filter Toggle */}
          <button
            type="button"
            onClick={() => setDealsOnly((v) => !v)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 10,
              border: `1.5px solid ${dealsOnly ? C.primary : C.border}`,
              background: dealsOnly ? C.tint : '#f8fbfa',
              color: dealsOnly ? C.primary : C.text,
              fontWeight: 800,
              fontSize: 12.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span>🏷️ Discounts Only</span>
            <span>{dealsOnly ? 'ON' : 'OFF'}</span>
          </button>
        </aside>

        {/* Right Product Grid Column */}
        <div style={{ minWidth: 0, width: '100%' }}>
          {/* Mobile Horizontal Filter Chips */}
          <div className="desktop-hide" style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
            {kind === 'phones' && !dealsOnly && (
              <div className="hide-scroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                {[
                  { id: 'all', label: 'All Mobiles' },
                  { id: 'smartphones', label: 'Smartphones' },
                  { id: 'iphones', label: 'iPhones' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPhoneType(tab.id as typeof phoneType);
                      selectBrand('All');
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 99,
                      fontWeight: 800,
                      fontSize: 12,
                      whiteSpace: 'nowrap',
                      minHeight: 38,
                      background: phoneType === tab.id ? C.primaryDark : '#fff',
                      color: phoneType === tab.id ? '#fff' : C.text,
                      border: `1px solid ${phoneType === tab.id ? C.primaryDark : C.border}`,
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="hide-scroll" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => selectBrand(b)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 99,
                    fontWeight: 700,
                    fontSize: 12,
                    whiteSpace: 'nowrap',
                    minHeight: 36,
                    background: brand === b ? C.primary : '#fff',
                    color: brand === b ? '#fff' : C.text,
                    border: `1px solid ${brand === b ? C.primary : C.border}`,
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Bar */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              border: `1px solid ${C.border}`,
              padding: '10px 14px',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: 12.5, color: C.muted, fontWeight: 700 }}>
              Showing <strong style={{ color: C.text }}>{Math.min(limit, list.length)}</strong> of <strong style={{ color: C.text }}>{list.length}</strong> results
            </div>
            <div className="hide-scroll" style={{ display: 'flex', gap: 6, overflowX: 'auto', alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginRight: 2 }}>Sort:</span>
              {sorts.map((s) => (
                <button
                  key={s.k}
                  type="button"
                  onClick={() => setSort(s.k)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    background: sort === s.k ? C.accent : C.tint2,
                    color: sort === s.k ? C.primaryDark : C.primary,
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {productsLoading && products.length === 0 ? (
            <ProductGridSkeleton count={8} />
          ) : list.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 20px', color: C.muted, background: '#fff', borderRadius: 16, border: `1px solid ${C.border}` }}>
              <Icon name="search" size={38} />
              <div style={{ fontWeight: 800, fontSize: 16, color: C.text, marginTop: 12 }}>No matching products found</div>
              <div style={{ fontSize: 13, marginTop: 4, marginBottom: 16 }}>Try clearing your filters or searching with a different keyword.</div>
              <button
                type="button"
                onClick={resetFilters}
                style={{ padding: '10px 22px', borderRadius: 10, background: C.primary, color: '#fff', fontWeight: 800, fontSize: 13 }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <StaggerGrid className="product-cards-grid">
              {list.slice(0, limit).map((p) => (
                <StaggerItem key={p.id} style={{ display: 'flex', height: '100%' }}>
                  <ProductCard p={p} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}

          {limit < list.length && (
            <div style={{ padding: '26px 0 0', textAlign: 'center' }}>
              <button
                type="button"
                className="tap"
                onClick={() => setLimit((n) => n + 12)}
                style={{
                  padding: '12px 32px',
                  borderRadius: 10,
                  background: C.primary,
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 13.5,
                  minHeight: 44,
                }}
              >
                Load More ({list.length - limit} remaining)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
