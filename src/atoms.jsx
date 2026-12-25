import { Fragment, useRef, useState, useEffect } from 'react';

export function RichText({ tokens }) {
  if (!Array.isArray(tokens)) return tokens;
  return (
    <>
      {tokens.map((t, i) => {
        if (typeof t === "string") return <Fragment key={i}>{t}</Fragment>;
        if (t.em)  return <em key={i}>{t.em}</em>;
        if (t.hl)  return <span key={i} className="hl">{t.hl}</span>;
        if (t.pin) return <span key={i} className="pin">{t.pin}</span>;
        return null;
      })}
    </>
  );
}

// The two layered waves shared by the hero's bottom edge and the section dividers.
export function Waves({ className, color }) {
  return (
    <svg className={className} viewBox="0 16 1200 64" preserveAspectRatio="none" style={{ color }} aria-hidden="true">
      <path fill="currentColor" opacity="0.5" d="M0 40 C 200 10, 400 70, 600 40 S 1000 10, 1200 40 L1200 80 L0 80 Z"/>
      <path fill="currentColor" d="M0 60 C 200 30, 400 90, 600 60 S 1000 30, 1200 60 L1200 80 L0 80 Z"/>
    </svg>
  );
}

export function WaveDivider({ color = "var(--foam)" }) {
  return <Waves className="wave-div" color={color} />;
}

// `instant` skips the fade, for content that comes back after its first appearance.
export function Reveal({ children, delay = 0, instant = false }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={"reveal" + (shown || instant ? " in" : "")} style={{ transitionDelay: delay + "ms" }}>
      {children}
    </div>
  );
}

export function WaveMark() {
  return (
    <svg className="wavemark" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 20 Q 15 10 30 20 T 58 20" />
      <path d="M2 32 Q 15 22 30 32 T 58 32" />
      <path d="M2 44 Q 15 34 30 44 T 58 44" />
    </svg>
  );
}
