import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, .pos-tile, .pos-proj-card';

export default function HandCursor({ enabled }) {
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState('normal'); // 'normal' | 'point'
  const [pressed, setPressed] = useState(false);
  const elRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-hand-cursor');
      return;
    }

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    document.documentElement.classList.add('has-hand-cursor');

    const onMove = (e) => {
      if (elRef.current) {
        elRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      setVisible(true);
      const target = e.target;
      const isInteractive = Boolean(target && target.closest && target.closest(INTERACTIVE_SELECTOR));
      setMode(isInteractive ? 'point' : 'normal');
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.documentElement.classList.remove('has-hand-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      className={`pos-hand-cursor ${visible ? 'is-visible' : ''} ${pressed ? 'is-pressed' : ''}`}
    >
      {mode === 'point' ? (
        <svg viewBox="0 0 48 52" width="40" height="44" className="pos-hand-svg">
          {/* Retro posterized pointing hand inspired by amuleeuw.com */}
          <path
            d="M14 4 C11.5 4 10 6 10 8.5 L10 23 L7.5 21 C5.2 19.3 2.5 20.5 2 23 C1.5 25 2.5 27 4.2 28.5 L12.5 38.5 C15 41.5 18 44 23 44 L31 44 C37 44 41 39.5 41 33.5 L41 21.5 C41 18.8 39 17 36.5 17 C35 17 33.8 17.7 33 18.7 C32.7 16.3 30.8 14.8 28.4 14.8 C26.7 14.8 25.3 15.6 24.5 16.8 C24.1 14.4 22.3 13 20 13 C18.8 13 17.8 13.4 17 14.1 L17 8.5 C17 6 15.8 4 14 4 Z"
            fill="#c9847c"
            stroke="#1a1210"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M17 18 L17 24 M24.5 16.5 L24.5 23.5 M32.8 18.5 L32.8 24.5"
            stroke="#1a1210"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M14 27 C17 25 25 26 30 30 C32 32 34 36 31 39 C26 42 18 40 14 34 Z"
            fill="#a5ad82"
            opacity="0.72"
          />
          <path
            d="M12.3 7.5 C12.3 6.2 14.6 6.2 14.6 7.5 L14.6 15.5 L12.3 15.5 Z"
            fill="#dfa79f"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 44 48" width="36" height="40" className="pos-hand-svg pos-hand-normal">
          <path
            d="M6 4 L6 34 L14 27 L20 39 L25 36.5 L19 25 L31 24.5 Z"
            fill="#c9847c"
            stroke="#1a1210"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M9 10 L9 26 L14.5 21.5 L23 21.2 Z" fill="#a5ad82" opacity="0.65" />
        </svg>
      )}
    </div>
  );
}
