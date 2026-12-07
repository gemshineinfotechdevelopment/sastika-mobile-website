import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { C, money } from '../theme';
import { useStore } from '../store';
import Icon from '../components/Icon';
import ProductArt from '../components/ProductArt';
import { Btn, PageHead, input } from './ui';
import { COUPONS, computeTotals } from './pricing';

export default function Cart() {
  const nav = useNavigate();
  const { cart, products, getProduct, setQty, removeFromCart, coupon, setCoupon, user } = useStore();
  const [code, setCode] = useState(coupon);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const t = computeTotals(cart, products, coupon, getProduct);

  const apply = (overrideCode?: string) => {
    const clean = (overrideCode ?? code).trim().toUpperCase();
    setCode(clean);
    const c = COUPONS[clean];
    if (c) {
      setCoupon(clean);
      setMsg({ ok: true, text: `${clean} applied · you saved ${money(c.amount)}` });
    } else {
      setMsg({ ok: false, text: 'Invalid coupon code' });
    }
  };

  const clearCoupon = () => {
    setCoupon('');
    setCode('');
    setMsg(null);
  };

  const remove = (id: string) => {
    setLeaving(id);
    window.setTimeout(() => {
      removeFromCart(id);
      setLeaving(null);
    }, 260);
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      nav('/login?redirect=/checkout');
    } else {
      nav('/checkout');
    }
  };

  if (t.lines.length === 0) {
    return (
      <div style={{ maxWidth: 560, margin: '56px auto', textAlign: 'center', padding: '36px 20px', background: '#fff', borderRadius: 18, border: `1px solid ${C.border}` }}>
        <div style={{ width: 96, height: 96, borderRadius: 99, background: C.tint, display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>
          <Icon name="cart" size={40} color={C.primary} />
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: 23, fontWeight: 900 }}>Your shopping cart is empty</h2>
        <p style={{ color: C.muted, fontSize: 13.5, marginBottom: 22 }}>
          Explore 5G smartphones, genuine accessories, and smart home appliances in Sivakasi.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Btn onClick={() => nav('/mobiles')} style={{ padding: '12px 26px', borderRadius: 10 }}>
            Shop Mobiles
          </Btn>
          <Btn variant="light" onClick={() => nav('/appliances')} style={{ padding: '12px 22px', borderRadius: 10 }}>
            Home Appliances
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="site-page-container" style={{ maxWidth: 1280, margin: '0 auto' }}>
      <PageHead title={`Shopping Cart (${t.lines.length} ${t.lines.length === 1 ? 'item' : 'items'})`} sub="Review items, apply offers, and proceed to secure checkout" />

      <div className="cart-grid" style={{ marginTop: 14 }}>
        {/* Left Column: Cart Items */}
        <div style={{ display: 'grid', gap: 12 }}>
          {t.lines.map(({ product: p, qty }) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                gap: 14,
                padding: 'clamp(12px, 2vw, 18px)',
                background: '#fff',
                borderRadius: 14,
                border: `1px solid ${C.border}`,
                opacity: leaving === p.id ? 0 : 1,
                transform: leaving === p.id ? 'translateX(40px)' : 'none',
                transition: 'all .25s ease',
              }}
            >
              <div
                onClick={() => nav(`/product/${p.id}`)}
                style={{
                  width: 96,
                  height: 106,
                  borderRadius: 12,
                  background: '#f7faf9',
                  border: '1px solid #edf3f1',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  cursor: 'pointer',
                  padding: 6,
                }}
              >
                <ProductArt category={p.category} color={p.color || C.primarySoft} size={82} image={p.image} alt={p.name} />
              </div>

              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div onClick={() => nav(`/product/${p.id}`)} style={{ cursor: 'pointer', minWidth: 0 }}>
                      <div style={{ fontSize: 10.5, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.6 }}>{p.brand}</div>
                      <div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.3, color: C.text, marginTop: 2 }}>{p.name}</div>
                    </div>
                    <button
                      onClick={() => remove(p.id)}
                      aria-label="Remove item"
                      style={{ width: 36, height: 36, borderRadius: 8, background: '#f8fafc', color: C.muted, display: 'grid', placeItems: 'center', flexShrink: 0 }}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 6 }}>
                    <span style={{ fontSize: 11.5, color: C.success, fontWeight: 700 }}>✓ In Stock · Sivakasi Dispatch</span>
                    {Number(p.warrantyMonths) > 0 && (
                      <span style={{ fontSize: 11, color: C.primary, background: C.tint2, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                        {p.warrantyMonths}-Month Warranty
                      </span>
                    )}
                    {Number(p.returnDays) > 0 && (
                      <span style={{ fontSize: 11, color: C.primary, background: C.tint2, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                        {p.returnDays}-Day Return
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 18, color: C.text }}>{money(p.price * qty)}</div>
                    {p.mrp > p.price && (
                      <div style={{ fontSize: 11.5, color: C.muted, textDecoration: 'line-through' }}>{money(p.mrp * qty)}</div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', background: C.tint2, border: `1px solid ${C.border}`, borderRadius: 10, padding: 2 }}>
                    <button
                      className="tap"
                      onClick={() => setQty(p.id, qty - 1)}
                      style={{ width: 36, height: 36, display: 'grid', placeItems: 'center' }}
                      aria-label="Decrease quantity"
                    >
                      <Icon name="minus" size={15} />
                    </button>
                    <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 800, fontSize: 14 }}>{qty}</span>
                    <button
                      className="tap"
                      onClick={() => setQty(p.id, Math.min(Math.max(1, p.stock), qty + 1))}
                      style={{ width: 36, height: 36, display: 'grid', placeItems: 'center' }}
                      aria-label="Increase quantity"
                    >
                      <Icon name="plus" size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Coupon + Sticky Order Summary */}
        <div style={{ position: 'sticky', top: 112, display: 'grid', gap: 14 }}>
          {/* Apply Coupon Card */}
          <div style={{ padding: 18, borderRadius: 14, background: '#fff', border: `1px solid ${C.border}` }}>
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7, color: C.text }}>
              <Icon name="tag" size={16} color={C.primary} />
              <span>Apply Promo Coupon</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  if (msg) setMsg(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && apply()}
                placeholder="Enter coupon code"
                style={{ ...input, padding: '10px 12px', fontSize: 13, fontWeight: 700, textTransform: 'uppercase' }}
              />
              {coupon ? (
                <Btn variant="light" onClick={clearCoupon} style={{ padding: '0 14px', fontSize: 12.5, borderRadius: 10 }}>
                  Remove
                </Btn>
              ) : (
                <Btn onClick={() => apply()} style={{ padding: '0 18px', fontSize: 13, borderRadius: 10 }}>
                  Apply
                </Btn>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
              {Object.entries(COUPONS).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => apply(k)}
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '4px 9px',
                    borderRadius: 6,
                    border: `1px dashed ${coupon === k ? C.success : C.primarySoft}`,
                    background: coupon === k ? C.successSoft : C.tint2,
                    color: coupon === k ? C.success : C.primary,
                  }}
                >
                  {k} · Save {money(v.amount)}
                </button>
              ))}
            </div>

            {msg && (
              <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: msg.ok ? C.success : C.danger }}>
                {msg.ok ? '✓ ' : '⚠ '}
                {msg.text}
              </div>
            )}
          </div>

          {/* Order Price Breakdown */}
          <div style={{ padding: 20, borderRadius: 14, background: '#fff', border: `1px solid ${C.border}` }}>
            <div style={{ fontWeight: 900, fontSize: 15.5, marginBottom: 14, color: C.text }}>Order Price Summary</div>
            <Row label="Items total (MRP)" value={money(t.mrpTotal)} />
            <Row label="Direct store discount" value={`− ${money(t.productDiscount)}`} green />
            {t.couponDiscount > 0 && <Row label={`Coupon (${coupon})`} value={`− ${money(t.couponDiscount)}`} green />}
            <Row label="Delivery (Sivakasi Express)" value="FREE" green />

            <div style={{ borderTop: `1px dashed ${C.border}`, margin: '14px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontWeight: 900, fontSize: 20 }}>
              <span>Total Payable</span>
              <span style={{ color: C.primary }}>{money(t.payable)}</span>
            </div>

            {t.saved > 0 && (
              <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 10, background: C.successSoft, color: C.success, fontSize: 12.5, fontWeight: 700 }}>
                🎉 You save {money(t.saved)} on this order!
              </div>
            )}

            {!user ? (
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  color: '#92400e',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>🔒</span>
                <span>Sign in to proceed to checkout &amp; GST invoice registration.</span>
              </div>
            ) : (
              <div
                style={{
                  marginTop: 14,
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: C.successSoft,
                  color: C.success,
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Icon name="check" size={14} color={C.success} stroke={3} />
                <span>
                  Signed in as <strong>{user.name}</strong>
                </span>
              </div>
            )}

            <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
              <Btn full onClick={handleProceedToCheckout} style={{ minHeight: 46, fontSize: 14, fontWeight: 800, borderRadius: 10 }}>
                {!user ? 'Sign In & Checkout' : 'Proceed to Checkout'} · {money(t.payable)} <Icon name="right" size={16} />
              </Btn>
              <Btn full variant="light" onClick={() => nav('/mobiles')} style={{ minHeight: 42, fontSize: 13, borderRadius: 10 }}>
                Continue Shopping
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, green }: { label: string; value: string; green?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, padding: '6px 0', color: green ? C.success : C.text, fontWeight: green ? 700 : 500 }}>
      <span style={{ color: green ? C.success : C.muted }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
