import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

/** Detects desktop fine pointer for mouse-follow 3D tilt without running on touch screens. */
export function useCanTilt(): boolean {
  const prefersReduced = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined' || !window.matchMedia) {
      setCanTilt(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const update = () => setCanTilt(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, [prefersReduced]);

  return canTilt;
}

/** Returns [ref, seen] — flips to true once the element scrolls into view. */
export function useInView<T extends HTMLElement>(threshold = 0.12): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

type Dir = 'up' | 'left' | 'right' | 'zoom' | 'fade';

const INITIAL_OFFSET: Record<Dir, { opacity: number; x?: number; y?: number; scale?: number }> = {
  up: { opacity: 0, y: 20 },
  left: { opacity: 0, x: -24 },
  right: { opacity: 0, x: 24 },
  zoom: { opacity: 0, scale: 0.94 },
  fade: { opacity: 0 },
};

/** GPU-accelerated Framer Motion scroll-triggered reveal wrapper. */
export function Reveal({
  children,
  delay = 0,
  dir = 'up',
  style,
  className,
}: {
  children: ReactNode;
  delay?: number;
  dir?: Dir;
  style?: CSSProperties;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      initial={INITIAL_OFFSET[dir]}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.48,
        delay: delay / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ willChange: 'transform, opacity', ...style }}
    >
      {children}
    </motion.div>
  );
}

/** Staggered grid container & item for desktop & mobile scroll reveals. */
export function StaggerGrid({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.045,
          },
        },
      }}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  style,
  className,
}: {
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      style={{ willChange: 'transform, opacity', ...style }}
    >
      {children}
    </motion.div>
  );
}

/** Smooth desktop-only 3D mouse-follow tilt card; gracefully inert on touch & reduced motion. */
export function Tilt3DCard({
  children,
  maxTilt = 5.5,
  style,
  className = '',
}: {
  children: ReactNode;
  maxTilt?: number;
  style?: CSSProperties;
  className?: string;
}) {
  const canTilt = useCanTilt();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sRx = useSpring(rx, { stiffness: 260, damping: 24, mass: 0.5 });
  const sRy = useSpring(ry, { stiffness: 260, damping: 24, mass: 0.5 });

  if (!canTilt) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(-py * maxTilt * 2);
    ry.set(px * maxTilt * 2);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        perspective: 900,
        rotateX: sRx,
        rotateY: sRy,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-linked subtle parallax wrapper for promotional sections. */
export function ParallaxLayer({
  children,
  offset = 24,
  style,
}: {
  children: ReactNode;
  offset?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [offset, -offset]);

  return (
    <div ref={ref} style={{ position: 'relative', ...style }}>
      <motion.div style={{ y, willChange: 'transform' }}>{children}</motion.div>
    </div>
  );
}

/** Counts up to a number when scrolled into view. */
export function CountUp({
  to,
  duration = 1400,
  prefix = '',
  suffix = '',
  decimals = 0,
  start,
}: {
  to: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  start?: boolean;
}) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.25);
  const prefersReduced = useReducedMotion();
  const [val, setVal] = useState(0);
  const go = start ?? seen;

  useEffect(() => {
    if (!go) return;
    if (prefersReduced) {
      setVal(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(to * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, to, duration, prefersReduced]);

  const shown = decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-IN');
  return (
    <span ref={ref}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

/** Cycles through words with a typing / deleting effect. */
export function Typewriter({ words, speed = 90, pause = 1400 }: { words: string[]; speed?: number; pause?: number }) {
  const prefersReduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [del, setDel] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setText(words[0] || '');
      return;
    }
    const word = words[i % words.length];
    let t: number;
    if (!del && text === word) t = window.setTimeout(() => setDel(true), pause);
    else if (del && text === '') {
      setDel(false);
      setI((n) => n + 1);
    } else {
      t = window.setTimeout(
        () => setText(del ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        del ? speed / 2 : speed,
      );
    }
    return () => window.clearTimeout(t);
  }, [text, del, i, words, speed, pause, prefersReduced]);

  return (
    <span>
      {text}
      {!prefersReduced && <span style={{ animation: 'blink 1s steps(1) infinite', marginLeft: 2 }}>|</span>}
    </span>
  );
}

/** Infinite horizontal ticker with seamless continuous rotation. */
export function Marquee({
  children,
  speed = 28,
  pauseOnHover = true,
  repeat = 4,
}: {
  children: ReactNode;
  speed?: number;
  pauseOnHover?: boolean;
  repeat?: number;
}) {
  const reps = Array.from({ length: Math.max(1, repeat) });
  return (
    <div
      className={pauseOnHover ? 'marquee-wrap' : ''}
      style={{
        overflow: 'hidden',
        width: '100%',
        position: 'relative',
        maskImage: 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
      }}
    >
      <div
        className="marquee-track"
        style={{
          display: 'flex',
          width: 'max-content',
          animation: `marquee ${speed}s linear infinite`,
          willChange: 'transform',
        }}
      >
        <div style={{ display: 'flex', gap: 12, paddingRight: 12, alignItems: 'center' }}>
          {reps.map((_, i) => (
            <div key={`track1-grp-${i}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {children}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, paddingRight: 12, alignItems: 'center' }} aria-hidden="true">
          {reps.map((_, i) => (
            <div key={`track2-grp-${i}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              {children}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Live countdown supporting either hours duration or specific target timestamp string. */
export function useCountdown(hoursOrTarget?: number | string): {
  d: string;
  h: string;
  hh: string;
  m: string;
  s: string;
  days: number;
  hours: number;
  mins: number;
  secs: number;
  totalSeconds: number;
  isExpired: boolean;
} {
  const calculateLeft = () => {
    if (typeof hoursOrTarget === 'string' && hoursOrTarget.trim()) {
      const targetTime = new Date(hoursOrTarget).getTime();
      if (!isNaN(targetTime)) {
        return Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
      }
    }
    const hrs = typeof hoursOrTarget === 'number' ? hoursOrTarget : 6;
    return Math.max(0, hrs * 3600);
  };

  const [left, setLeft] = useState(calculateLeft);

  useEffect(() => {
    setLeft(calculateLeft());
    const t = window.setInterval(() => {
      setLeft((n) => {
        if (typeof hoursOrTarget === 'string' && hoursOrTarget.trim()) {
          const targetTime = new Date(hoursOrTarget).getTime();
          if (!isNaN(targetTime)) {
            return Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
          }
        }
        return Math.max(0, n - 1);
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [hoursOrTarget]);

  const p = (n: number) => String(Math.max(0, n)).padStart(2, '0');
  const d = Math.floor(left / 86400);
  const h = Math.floor((left % 86400) / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  const totalHours = Math.floor(left / 3600);

  return {
    d: p(d),
    h: p(totalHours),
    hh: p(h),
    m: p(m),
    s: p(s),
    days: d,
    hours: totalHours,
    mins: m,
    secs: s,
    totalSeconds: left,
    isExpired: left <= 0,
  };
}

/** Animated bar that fills when visible. */
export function FillBar({ pct, color, bg, height = 8 }: { pct: number; color: string; bg: string; height?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} style={{ height, background: bg, borderRadius: 99, overflow: 'hidden' }}>
      <div
        style={{
          height: '100%',
          width: seen ? `${pct}%` : '0%',
          background: color,
          borderRadius: 99,
          transition: 'width 1.1s cubic-bezier(.22,1,.36,1) .15s',
        }}
      />
    </div>
  );
}
