import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { C } from '../theme';
import Icon from './Icon';

interface FlyingItem {
  id: number;
  image?: string;
  color?: string;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  endX: number;
  endY: number;
}

interface CartToast {
  id: number;
  name: string;
}

interface FlyToCartContextShape {
  registerCartTarget: (key: string, el: HTMLElement | null) => void;
  triggerFlyToCart: (opts: { sourceEl?: HTMLElement | null; image?: string; color?: string; name?: string }) => void;
}

const FlyCtx = createContext<FlyToCartContextShape>({
  registerCartTarget: () => {},
  triggerFlyToCart: () => {},
});

export function FlyToCartProvider({ children }: { children: ReactNode }) {
  const targetsRef = useRef<Map<string, HTMLElement>>(new Map());
  const [flights, setFlights] = useState<FlyingItem[]>([]);
  const [toast, setToast] = useState<CartToast | null>(null);
  const seqRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();

  const registerCartTarget = useCallback((key: string, el: HTMLElement | null) => {
    if (el) {
      targetsRef.current.set(key, el);
    } else {
      targetsRef.current.delete(key);
    }
  }, []);

  const findVisibleCartRect = (): DOMRect | null => {
    for (const el of targetsRef.current.values()) {
      if (!el || !el.isConnected) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return rect;
      }
    }
    return null;
  };

  const triggerFlyToCart = useCallback(
    ({ sourceEl, image, color, name }: { sourceEl?: HTMLElement | null; image?: string; color?: string; name?: string }) => {
      const id = ++seqRef.current;

      // Clean feedback toast pill
      if (name) {
        setToast({ id, name });
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => {
          setToast((curr) => (curr?.id === id ? null : curr));
        }, 2200);
      }

      if (prefersReduced || !sourceEl) return;

      const srcRect = sourceEl.getBoundingClientRect();
      const destRect = findVisibleCartRect();
      if (!destRect || srcRect.width === 0) return;

      const size = Math.min(76, Math.max(48, Math.min(srcRect.width, srcRect.height) * 0.6));
      const startX = srcRect.left + srcRect.width / 2 - size / 2;
      const startY = srcRect.top + srcRect.height / 2 - size / 2;
      const endX = destRect.left + destRect.width / 2 - size / 2;
      const endY = destRect.top + destRect.height / 2 - size / 2;

      setFlights((prev) => [
        ...prev.slice(-3),
        { id, image, color, startX, startY, startW: size, startH: size, endX, endY },
      ]);
    },
    [prefersReduced],
  );

  return (
    <FlyCtx.Provider value={{ registerCartTarget, triggerFlyToCart }}>
      {children}

      {/* GPU-accelerated Flying Product Portal */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 12000,
          overflow: 'hidden',
        }}
      >
        <AnimatePresence>
          {flights.map((f) => {
            const midX = (f.startX + f.endX) / 2;
            const arcLift = Math.min(f.startY, f.endY) - 65;
            return (
              <motion.div
                key={f.id}
                initial={{
                  x: f.startX,
                  y: f.startY,
                  scale: 1,
                  opacity: 0.96,
                  rotate: 0,
                }}
                animate={{
                  x: [f.startX, midX, f.endX],
                  y: [f.startY, arcLift, f.endY],
                  scale: [1, 0.72, 0.24],
                  opacity: [0.96, 1, 0.2],
                  rotate: [0, -8, 12],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.62,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onAnimationComplete={() => {
                  setFlights((prev) => prev.filter((item) => item.id !== f.id));
                }}
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: f.startW,
                  height: f.startH,
                  borderRadius: 16,
                  background: '#ffffff',
                  border: `2px solid ${C.accent}`,
                  boxShadow: '0 12px 30px rgba(11,74,67,0.28)',
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                  willChange: 'transform, opacity',
                  padding: 5,
                }}
              >
                {f.image ? (
                  <img
                    src={f.image}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '70%',
                      height: '70%',
                      borderRadius: 10,
                      background: f.color || C.primary,
                      display: 'grid',
                      placeItems: 'center',
                      color: '#fff',
                    }}
                  >
                    <Icon name="phone" size={20} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Clean Apple-style Added to Cart Feedback Pill */}
      <div
        style={{
          position: 'fixed',
          bottom: 'calc(76px + env(safe-area-inset-bottom))',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 11900,
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '10px 18px',
                borderRadius: 99,
                background: C.primaryDark,
                color: '#ffffff',
                fontSize: 12.5,
                fontWeight: 700,
                boxShadow: '0 12px 32px rgba(6,51,46,0.32)',
                border: `1px solid rgba(246,196,69,0.4)`,
                whiteSpace: 'nowrap',
                maxWidth: '90vw',
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 99,
                  background: C.success,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name="check" size={12} color="#fff" stroke={3} />
              </span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Added <b style={{ color: C.accent }}>{toast.name}</b> to cart
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </FlyCtx.Provider>
  );
}

export function useFlyToCart(): FlyToCartContextShape {
  return useContext(FlyCtx);
}
