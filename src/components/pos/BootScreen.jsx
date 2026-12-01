import { useEffect, useState } from 'react';
import { PROJECTS, PROFILE } from '../../data/portfolioData';

export default function BootScreen({ onEnter, reducedMotion }) {
  const [pct, setPct] = useState(reducedMotion ? 100 : 12);
  const done = pct >= 100;

  useEffect(() => {
    if (reducedMotion) {
      setPct(100);
      return;
    }
    const timer = setInterval(() => {
      setPct((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, prev + 22);
      });
    }, 110);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnter]);

  const connectedCount = Math.max(1, Math.round((pct / 100) * PROJECTS.length));

  return (
    <div
      className={`pos-boot ${done ? 'is-done' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Ilham Saputra portfolio startup screen"
      onClick={(e) => {
        if (e.target === e.currentTarget) onEnter();
      }}
    >
      <div className="pos-boot-box">
        <div className="pos-boot-header">
          <h2>
            {done ? (
              'Scanning is complete'
            ) : (
              <>
                Scanning portfolio terminal{' '}
                <span className="pos-boot-pct">{pct}%</span>
              </>
            )}
          </h2>
        </div>

        <div className="pos-boot-panel">
          <div className="pos-boot-title">{PROFILE.handle.toUpperCase()}</div>

          <div className="pos-boot-stats">
            <div className="pos-boot-row">
              <span>Number of live projects:</span>
              <span>{PROJECTS.length}</span>
            </div>
            <div className="pos-boot-row">
              <span>Built-in POS apps:</span>
              <span>7</span>
            </div>
            <div className="pos-boot-row">
              <span>Campus:</span>
              <span>{PROFILE.campus}</span>
            </div>
            <div className="pos-boot-row">
              <span>Location:</span>
              <span>{PROFILE.location}</span>
            </div>
          </div>

          <div className="pos-boot-conn">
            <p>
              Connected to ({connectedCount} of {PROJECTS.length})
            </p>
            <p>PORTFOLIO POS 2026 (ID)</p>
          </div>
        </div>

        <button
          type="button"
          className="pos-boot-enter"
          onClick={onEnter}
        >
          Press HERE to enter website
        </button>
      </div>
    </div>
  );
}
