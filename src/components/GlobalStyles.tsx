import { useEffect } from 'react';
import { C, FONT } from '../theme';

const css = `
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;overflow-wrap:break-word}
html,body,#root{margin:0;padding:0;min-height:100%}
body{font-family:${FONT};color:${C.text};background:${C.bg};-webkit-font-smoothing:antialiased}
button,input,select,textarea{font-family:inherit;font-size:inherit;color:inherit;box-sizing:border-box}
button{cursor:pointer;border:none;background:none;padding:0}
a{color:inherit;text-decoration:none}
::selection{background:${C.accent};color:${C.primaryDark}}
.hide-scroll{scrollbar-width:none}
.hide-scroll::-webkit-scrollbar{display:none}
input:focus,select:focus,textarea:focus{outline:2px solid ${C.primarySoft};outline-offset:0;border-color:${C.primarySoft}!important}

/* Remove spin buttons and arrows from all number inputs */
input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
input[type=number] {
  -moz-appearance: textfield !important;
  appearance: textfield !important;
}

/* Ensure all select elements, dropdowns, and inputs stay strictly within screen boundaries */
select, input, textarea {
  max-width: 100% !important;
  box-sizing: border-box !important;
}

select {
  text-overflow: ellipsis !important;
  overflow: hidden !important;
}

select option {
  max-width: 100% !important;
  white-space: normal !important;
  word-break: break-word !important;
}

@media (max-width: 768px) {
  select {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
    text-overflow: ellipsis !important;
  }
  
  .dropdown, .dropdown-menu, [role="listbox"], [role="menu"] {
    max-width: calc(100vw - 16px) !important;
    box-sizing: border-box !important;
    overflow-x: hidden !important;
  }
}
.tap{transition:transform .18s ease,box-shadow .18s ease}
.tap:active{transform:scale(.95)}
.lift{transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease}
.lift:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(11,74,67,.12)}
.product-card-item:hover .product-card-art img{transform:scale(1.06)}
.product-card-art img{transition:transform .32s cubic-bezier(.2,.8,.2,1)}
.skeleton-box{background:linear-gradient(90deg,#e6efed 25%,#f2f8f7 50%,#e6efed 75%);background-size:200% 100%;animation:shimmer 1.4s infinite linear;border-radius:10px}
.row-hover{transition:background .15s ease}
.row-hover:hover{background:${C.tint2}}

@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideRight{from{transform:translateX(-100%)}to{transform:none}}
@keyframes slideUp{from{transform:translateY(100%)}to{transform:none}}
@keyframes float{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-16px) rotate(3deg)}}
@keyframes floatSoft{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes orb{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(18px,-26px) scale(1.15)}66%{transform:translate(-14px,12px) scale(.92)}}
@keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 rgba(246,196,69,.65)}70%{box-shadow:0 0 0 16px rgba(246,196,69,0)}100%{box-shadow:0 0 0 0 rgba(246,196,69,0)}}
@keyframes pulseDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.5)}}
@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.marquee-track{display:flex;width:max-content;will-change:transform}
.marquee-wrap:hover .marquee-track{animation-play-state:paused}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes sheen{0%{transform:translateX(-120%) skewX(-20deg)}60%,100%{transform:translateX(220%) skewX(-20deg)}}
@keyframes pop{0%{transform:scale(1)}40%{transform:scale(1.4)}100%{transform:scale(1)}}
@keyframes bounceIn{0%{transform:scale(.3);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes confetti{0%{transform:translateY(-10px) rotate(0);opacity:1}100%{transform:translateY(260px) rotate(540deg);opacity:0}}
@keyframes wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
@keyframes tilt3d{0%,100%{transform:perspective(700px) rotateY(-12deg) rotateX(4deg)}50%{transform:perspective(700px) rotateY(12deg) rotateX(-2deg)}}

.discount-badge-gleam { position: relative; overflow: hidden; }
.discount-badge-gleam::after { content: ''; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.55) 50%, transparent 75%); transform: translateX(-120%) skewX(-20deg); animation: sheen 4.2s ease-in-out infinite; pointer-events: none; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .marquee-track { animation: none !important; }
  .discount-badge-gleam::after { display: none !important; }
}

html,body{overflow-x:clip;width:100%;max-width:100%}

.croma-container { max-width: 1440px; margin: 0 auto; width: 100%; box-sizing: border-box; }
.catalog-layout-grid { display: grid; grid-template-columns: 260px 1fr; gap: 24px; align-items: start; }

@media (min-width: 1024px) {
  .site-desktop-sidebar { display: flex !important; }
  .site-desktop-header { display: flex !important; position: sticky !important; top: 0 !important; z-index: 100 !important; }
  .site-mobile-header { display: none !important; }
  .site-mobile-bottom-nav { display: none !important; }
  .pdp-mobile-sticky-bar { display: none !important; }
  .desktop-hide { display: none !important; }
  .hero-wrapper { width: 100% !important; max-width: 100% !important; margin: 0 !important; border-radius: 0 !important; overflow: hidden !important; display: block !important; }
  .hero-banner-img { width: 100% !important; height: calc(100vh - 138px) !important; height: calc(100dvh - 138px) !important; min-height: 460px !important; max-height: 780px !important; object-fit: cover !important; object-position: center !important; display: block !important; }
  .hero-banner-video { filter: contrast(1.04) saturate(1.04); backface-visibility: hidden; transform: translateZ(0); }
  .hero-banner-video::-webkit-media-controls,
  .hero-banner-video::-webkit-media-controls-enclosure { display: none !important; opacity: 0 !important; }
  .hero-stage-grid { display: grid !important; grid-template-columns: 1.12fr 0.88fr !important; align-items: center !important; gap: 32px !important; padding: 40px 48px 28px !important; }
  .hero-stage-copy { order: 1 !important; text-align: left !important; align-items: flex-start !important; }
  .hero-stage-visual { order: 2 !important; }
  .trust-strip-grid { display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 14px !important; }
  .product-detail-grid { display: grid !important; grid-template-columns: 1.02fr 1.15fr !important; gap: 36px !important; align-items: start !important; }
  .pdp-gallery-col { position: sticky !important; top: 112px !important; }
  .cart-grid { display: grid !important; grid-template-columns: 1.55fr 1fr !important; gap: 28px !important; align-items: start !important; }
  .checkout-grid { display: grid !important; grid-template-columns: 1.45fr 1fr !important; gap: 28px !important; align-items: start !important; }
  .site-page-container { max-width: 1440px !important; margin: 0 auto !important; padding: 20px 28px 48px !important; }
  .product-cards-grid { display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)) !important; gap: 18px !important; align-items: stretch !important; }
  .product-cards-grid.dense { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
  .product-cards-grid > * { height: 100% !important; display: flex !important; min-width: 0 !important; }
  .product-cards-grid .product-card-item { width: 100% !important; height: 100% !important; }
  .categories-grid { display: grid !important; grid-template-columns: repeat(6, minmax(0, 1fr)) !important; gap: 14px !important; align-items: stretch !important; }
  .categories-grid > * { height: 100% !important; display: flex !important; min-width: 0 !important; }
  .categories-grid .category-box-card { width: 100% !important; height: 100% !important; min-height: 150px !important; box-sizing: border-box !important; }
  .brands-showcase-grid { display: grid !important; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)) !important; gap: 14px !important; }
  .desktop-footer { padding: 48px 32px 24px !important; }
  .mobile-carousel-strip { display: grid !important; grid-template-columns: repeat(4, minmax(0, 1fr)) !important; gap: 18px !important; align-items: stretch !important; overflow: visible !important; }
  .mobile-carousel-strip > * { height: 100% !important; display: flex !important; min-width: 0 !important; }
}

@media (min-width: 1360px) {
  .product-cards-grid.dense { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; gap: 18px !important; }
  .mobile-carousel-strip.dense { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; }
}

@media (max-width: 1023px) {
  .site-desktop-sidebar { display: none !important; }
  .site-desktop-top-bar { display: none !important; }
  .site-desktop-navbar { display: none !important; }
  .site-desktop-header { display: none !important; }
  .site-mobile-header { display: flex !important; }
  .site-mobile-bottom-nav { display: grid !important; }
  .mobile-hide { display: none !important; }
  .catalog-layout-grid { display: flex !important; flex-direction: column !important; gap: 14px !important; }
  .hero-wrapper { width: calc(100% - 20px) !important; margin: 8px auto 0 !important; border-radius: 18px !important; overflow: hidden !important; position: relative !important; display: block !important; }
  .hero-stage-grid { display: flex !important; flex-direction: column !important; align-items: center !important; gap: 12px !important; padding: 18px 16px 14px !important; }
  .hero-stage-visual { order: 1 !important; width: 100% !important; }
  .hero-stage-copy { order: 2 !important; width: 100% !important; text-align: center !important; align-items: center !important; }
  .trust-strip-grid { display: grid !important; grid-template-columns: 1fr !important; gap: 8px !important; }
  .stats-band-box { grid-template-columns: repeat(2, 1fr) !important; gap: 14px 10px !important; padding: 18px 14px !important; border-radius: 16px !important; margin-top: 22px !important; }
  .categories-grid { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 10px !important; align-items: stretch !important; overflow: visible !important; }
  .categories-grid > * { height: 100% !important; width: 100% !important; min-width: 0 !important; display: flex !important; }
  .categories-grid .category-box-card { width: 100% !important; height: 100% !important; min-height: 136px !important; padding: 14px 10px !important; box-sizing: border-box !important; }
  .categories-grid .category-icon-box { width: 44px !important; height: 44px !important; margin-bottom: 8px !important; }
  .mobile-carousel-strip { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 12px !important; align-items: stretch !important; overflow: visible !important; padding: 0 !important; }
  .mobile-carousel-strip > * { width: 100% !important; min-width: 0 !important; height: 100% !important; display: flex !important; }
  .brands-showcase-grid { display: flex !important; gap: 10px !important; overflow-x: auto !important; padding: 2px 2px 8px !important; scrollbar-width: none !important; }
  .brands-showcase-grid::-webkit-scrollbar { display: none !important; }
  .brands-showcase-grid > * { flex: 0 0 140px !important; }
  .spotlight-card { padding: 20px 16px !important; grid-template-columns: 1fr !important; gap: 18px !important; border-radius: 18px !important; }
  .trust-shield-card { padding: 20px 14px !important; margin-top: 22px !important; border-radius: 18px !important; }
  .newsletter-card { padding: 20px 16px !important; border-radius: 18px !important; }
  .product-detail-grid { display: flex !important; flex-direction: column !important; gap: 16px !important; }
  .pdp-gallery-col { position: static !important; top: auto !important; width: 100% !important; }
  .cart-grid { display: flex !important; flex-direction: column !important; gap: 16px !important; }
  .checkout-grid { display: flex !important; flex-direction: column !important; gap: 16px !important; }
  .site-page-container { padding: 12px 10px 28px !important; width: 100% !important; box-sizing: border-box !important; }
  .product-cards-grid { display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 12px !important; align-items: stretch !important; }
  .product-cards-grid > * { height: 100% !important; display: flex !important; min-width: 0 !important; }
  .product-cards-grid .product-card-item { width: 100% !important; height: 100% !important; }
  .brand-ticker-head { flex-direction: column !important; align-items: flex-start !important; gap: 4px !important; font-size: 11px !important; }
  .flash-deal-box { padding: 16px 12px !important; margin: 18px 0 0 !important; border-radius: 16px !important; }
  .desktop-footer { padding: 28px 16px calc(92px + env(safe-area-inset-bottom)) !important; }
  .service-booking-card { padding: 20px 14px !important; border-radius: 18px !important; width: 100% !important; max-width: 100% !important; box-sizing: border-box !important; overflow: hidden !important; }
  .service-form-row { display: grid !important; grid-template-columns: 1fr !important; gap: 10px !important; width: 100% !important; box-sizing: border-box !important; }
}

@media (min-width: 560px) and (max-width: 1023px) {
  .trust-strip-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 10px !important; }
}

@media (max-width: 767px) {
  .categories-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }
  .product-cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }
  .mobile-carousel-strip { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 10px !important; }
  .product-card-item { padding: 10px !important; }
  .product-card-art { height: 128px !important; padding: 6px !important; }
}

.service-booking-card { width: 100%; max-width: 100%; box-sizing: border-box; }
.service-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; width: 100%; box-sizing: border-box; }
@media (max-width: 560px) {
  .service-form-row { grid-template-columns: 1fr !important; gap: 10px !important; }
}

/* ==================== ADMIN PANEL COMPLETE MOBILE RESPONSIVENESS ==================== */
.admin-root-container {
  display: flex;
  height: 100vh;
  height: 100dvh;
  max-height: 100vh;
  max-height: 100dvh;
  background: ${C.bg};
  width: 100%;
  max-width: 100vw;
  overflow: hidden;
}

.admin-sidebar {
  width: 252px;
  background: ${C.primary};
  color: #fff;
  padding: 22px 14px;
  display: flex;
  flex-direction: column;
  position: relative;
  height: 100%;
  flex-shrink: 0;
  z-index: 1000;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  overflow-y: auto;
}

.admin-main-content {
  flex: 1;
  min-width: 0;
  width: 100%;
  max-width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
}

.admin-header {
  position: sticky !important;
  top: 0 !important;
  z-index: 100 !important;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid ${C.border};
  padding: 12px 28px;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.admin-page-body {
  padding: 24px 28px 40px;
  max-width: 1500px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

.admin-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 18px;
}

.admin-split-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  margin-bottom: 18px;
  align-items: start;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.admin-split-grid > * {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.admin-split-orders {
  display: grid;
  grid-template-columns: 1.7fr 1fr;
  gap: 16px;
  align-items: start;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.admin-split-orders > * {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.admin-split-inventory {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 16px;
  align-items: start;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.admin-split-inventory > * {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

.admin-kanban-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  align-items: start;
}

.admin-telemetry-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 14px 20px;
  background: #fff;
  border-radius: 16px;
  border: 1px solid ${C.border};
  margin-bottom: 18px;
}

.admin-table-scroll {
  display: block;
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x pan-y;
  scroll-behavior: smooth;
  position: relative;
  scrollbar-width: auto;
  scrollbar-color: #0b4a43 #e2e8f0;
  padding-bottom: 8px;
  margin-bottom: 4px;
}

/* Prominent, always visible horizontal scrollbar for Chromium / WebKit */
.admin-table-scroll::-webkit-scrollbar {
  height: 9px !important;
  width: 9px !important;
  display: block !important;
  -webkit-appearance: none !important;
}

.admin-table-scroll::-webkit-scrollbar-track {
  background: #f1f5f9 !important;
  border-radius: 99px !important;
  border: 1px solid #e2e8f0 !important;
  margin: 0 4px !important;
}

.admin-table-scroll::-webkit-scrollbar-thumb {
  background: #0b4a43 !important;
  border-radius: 99px !important;
  border: 2px solid #f1f5f9 !important;
}

.admin-table-scroll::-webkit-scrollbar-thumb:hover {
  background: #07332e !important;
}

.admin-table-scroll table {
  width: 100%;
  table-layout: auto;
}

.admin-scroll-hint {
  display: none !important;
}

@media (max-width: 1100px) {
  .admin-scroll-hint {
    display: none !important;
  }
}

.admin-mobile-only {
  display: none !important;
}

.admin-desktop-only {
  display: flex !important;
}

/* Admin form grid (used inside modals / product form) */
.admin-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.admin-modal-body {
  scrollbar-width: thin;
  scrollbar-color: #0b4a43 #f1f5f9;
}
.admin-modal-body::-webkit-scrollbar {
  width: 7px !important;
  display: block !important;
}
.admin-modal-body::-webkit-scrollbar-track {
  background: #f1f5f9 !important;
  border-radius: 99px !important;
}
.admin-modal-body::-webkit-scrollbar-thumb {
  background: #0b4a43 !important;
  border-radius: 99px !important;
}

@media (max-width: 960px) {
  .admin-mobile-only {
    display: flex !important;
  }
  .admin-desktop-only {
    display: none !important;
  }
  .admin-sidebar {
    position: fixed !important;
    top: 0 !important;
    bottom: 0 !important;
    left: 0 !important;
    height: 100vh !important;
    height: 100dvh !important;
    width: 280px !important;
    max-width: 85vw !important;
    transform: translateX(-105%) !important;
    box-shadow: 0 0 40px rgba(0,0,0,0.5) !important;
    z-index: 1000 !important;
  }
  .admin-sidebar.admin-sidebar-open {
    transform: translateX(0) !important;
  }
  .admin-header {
    padding: 10px 10px !important;
    gap: 8px !important;
    justify-content: space-between !important;
  }
  .service-desk-mobile-hide {
    display: none !important;
  }
  .admin-page-body {
    padding: 12px 10px 36px !important;
    overflow-x: hidden !important;
  }
  .admin-kpi-grid {
    display: grid !important;
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 10px !important;
    margin-bottom: 14px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  /* Force KPI cards to not overflow */
  .admin-kpi-grid > * {
    min-width: 0 !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  .admin-split-grid,
  .admin-split-orders,
  .admin-split-inventory {
    grid-template-columns: 1fr !important;
    gap: 14px !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    box-sizing: border-box !important;
  }
  .admin-split-grid > *,
  .admin-split-orders > *,
  .admin-split-inventory > * {
    min-width: 0 !important;
    max-width: 100% !important;
    width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  .admin-split-orders > div:last-child {
    position: static !important;
  }
  .admin-kanban-grid {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }
  .admin-telemetry-bar {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 12px 10px !important;
    padding: 12px !important;
  }
  /* Remove border-right on telemetry items (they don't make sense on mobile when stacked) */
  .admin-telemetry-bar > div {
    border-right: none !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  /* Table scrolling: ensure smooth horizontal touch scrolling with visible scrollbar */
  .admin-table-scroll {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    -webkit-overflow-scrolling: touch !important;
    touch-action: pan-x pan-y !important;
    scrollbar-width: thin !important;
    scrollbar-color: #0b4a43 #e2e8f0 !important;
    padding-bottom: 8px !important;
    box-sizing: border-box !important;
  }
  .admin-table-scroll::-webkit-scrollbar {
    height: 7px !important;
    display: block !important;
    -webkit-appearance: none !important;
  }
  .admin-table-scroll::-webkit-scrollbar-track {
    background: #e2e8f0 !important;
    border-radius: 99px !important;
  }
  .admin-table-scroll::-webkit-scrollbar-thumb {
    background: #0b4a43 !important;
    border-radius: 99px !important;
  }
  .admin-scroll-hint {
    display: none !important;
  }
  .admin-table-scroll table {
    min-width: 600px !important;
  }
  /* Ensure panels don't overflow */
  .admin-page-body > div {
    max-width: 100% !important;
    overflow-x: hidden !important;
  }
  /* Panels should not overflow */
  .admin-page-body [style*="borderRadius"] {
    max-width: 100% !important;
    box-sizing: border-box !important;
  }

  /* Admin form grids should stack on mobile */
  .admin-form-grid {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }

  /* Settings page grids - force stack on mobile */
  .admin-page-body [style*="repeat(auto-fit"] {
    grid-template-columns: 1fr !important;
  }
}

/* Overview & Page Title Action Buttons Responsiveness */
.admin-overview-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  max-width: 100%;
}
.admin-overview-secondary-group {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

/* Appliances Brand Filter Bar & Sleek Horizontal Scroll */
.admin-appliances-brand-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
}

.admin-appliances-brand-scroll {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-x pan-y;
  padding-bottom: 8px;
  padding-top: 3px;
}

.admin-appliances-brand-scroll::-webkit-scrollbar {
  height: 5px !important;
  display: block !important;
  -webkit-appearance: none !important;
}

.admin-appliances-brand-scroll::-webkit-scrollbar-button {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

.admin-appliances-brand-scroll::-webkit-scrollbar-track {
  background: #f1f5f9 !important;
  border-radius: 99px !important;
}

.admin-appliances-brand-scroll::-webkit-scrollbar-thumb {
  background: #cbd5e1 !important;
  border-radius: 99px !important;
}

.admin-appliances-brand-scroll::-webkit-scrollbar-thumb:hover {
  background: #0b4a43 !important;
}

@media (max-width: 640px) {
  .admin-appliances-brand-bar {
    width: 100% !important;
  }
  .admin-page-title-row {
    flex-direction: column !important;
    align-items: stretch !important;
    justify-content: flex-start !important;
    gap: 12px !important;
    margin-bottom: 16px !important;
  }
  .admin-page-title-row .admin-page-title-content,
  .admin-page-title-row > div:first-child {
    flex: 0 0 auto !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
  }
  .admin-page-title-actions {
    width: 100% !important;
    max-width: 100% !important;
    margin-top: 0 !important;
  }
  .admin-overview-actions {
    display: flex !important;
    flex-direction: column !important;
    width: 100% !important;
    max-width: 100% !important;
    gap: 8px !important;
  }
  .admin-overview-primary-btn {
    width: 100% !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    padding: 12px 16px !important;
    font-size: 13.5px !important;
    font-weight: 800 !important;
    border-radius: 12px !important;
    box-shadow: 0 4px 14px rgba(11,74,67,.22) !important;
  }
  .admin-overview-secondary-group {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 8px !important;
    width: 100% !important;
  }
  .admin-overview-secondary-group button {
    width: 100% !important;
    justify-content: center !important;
    padding: 9px 6px !important;
    font-size: 11.5px !important;
    text-align: center !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }
}

@media (max-width: 560px) {
  .admin-kpi-grid {
    display: grid !important;
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 8px !important;
    margin-bottom: 12px !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  .admin-kpi-grid > * {
    min-width: 0 !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
    overflow: hidden !important;
  }
  .admin-telemetry-bar {
    display: grid !important;
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 8px !important;
    padding: 10px 8px !important;
    box-sizing: border-box !important;
  }
  .admin-page-body {
    padding: 10px 8px 32px !important;
    overflow-x: hidden !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  .admin-header {
    padding: 8px 8px !important;
    gap: 6px !important;
  }
  /* Kanban cards: tighter padding */
  .admin-kanban-grid > div {
    padding: 10px !important;
  }
}
`;

export default function GlobalStyles() {
  useEffect(() => {
    // Prevent mouse wheel from changing values on number inputs
    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      const active = document.activeElement as HTMLElement | null;
      const isTargetNum = target && target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'number';
      const isActiveNum = active && active.tagName === 'INPUT' && (active as HTMLInputElement).type === 'number';

      if (isTargetNum || isActiveNum) {
        if (isActiveNum) (active as HTMLInputElement).blur();
        if (isTargetNum) {
          (target as HTMLInputElement).blur();
          e.preventDefault();
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });

    // Directly bind to inputs when focused to guarantee no value mutation on wheel
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'number') {
        const input = target as HTMLInputElement;
        const disableWheel = (ev: WheelEvent) => {
          ev.preventDefault();
          input.blur();
        };
        input.addEventListener('wheel', disableWheel, { passive: false });
      }
    };

    document.addEventListener('focusin', handleFocusIn);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, []);

  return <style>{css}</style>;
}
