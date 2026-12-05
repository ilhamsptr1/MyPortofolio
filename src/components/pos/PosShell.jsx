import { useEffect, useState } from 'react';
import { IlhamMark } from './AppIcons';

function formatClock(date) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const day = days[date.getDay()];
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${day}  ${hh}:${mm}`;
}

export default function PosShell({
  title,
  activeApp,
  theme,
  wallpaper = 'olive',
  reducedMotion,
  muted,
  onToggleMute,
  onBack,
  onHome,
  onOpenApp,
  music,
  sound,
  canGoBack,
  isBootingMark,
  t,
  children,
}) {
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const id = setInterval(() => setClock(formatClock(new Date())), 15000);
    return () => clearInterval(id);
  }, []);

  const paletteClass = theme === 'dark' ? 'pos-pal-black' : 'pos-pal-white';
  const wallClass = `pos-wall-${wallpaper}`;

  return (
    <div className={`pos-stage ${paletteClass} ${wallClass} ${reducedMotion ? 'pos-rm' : ''}`}>
      {/* Studio Olive Backdrop */}
      <div className="pos-wall" aria-hidden="true" />

      {/* Floating Top-Left Home Mark Button */}
      <button
        type="button"
        className="pos-float-home"
        onClick={onHome}
        aria-label={t.nav.home}
        title={t.nav.home}
      >
        <span className="pos-float-home-box">
          <IlhamMark className="pos-float-home-svg" color="#141414" />
        </span>
      </button>

      {/* Floating Audio Mute Toggle */}
      <button
        type="button"
        className="pos-float-mute"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        aria-pressed={muted}
        title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
      >
        {muted ? (
          <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
            <path d="M10 18 H18 L28 10 V38 L18 30 H10 Z" fill="#ffffff" />
            <path
              d="M34 19 L42 29 M42 19 L34 29"
              stroke="#ffffff"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
            <path d="M10 18 H18 L28 10 V38 L18 30 H10 Z" fill="#ffffff" />
            <path
              d="M33 18 C36.5 21.2 36.5 26.8 33 30 M37 14 C42.5 19.5 42.5 28.5 37 34"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>

      {/* Physical POS Hardware Terminal Container */}
      <div className="pos-hardware-wrap">
        <div className="pos-hardware">
          {/* Mobile Speed-Point Top Thermal Printer Head Cap */}
          <div className="pos-mobile-cap" aria-hidden="true">
            <IlhamMark className="pos-mobile-cap-mark" color="#a6a69f" />
            <span className="pos-mobile-cam" />
          </div>

          {/* Matte-Black Bezel Frame */}
          <div className="pos-bezel">
            {/* Desktop Right-Side Magnetic Stripe Card Reader */}
            <div className="pos-card-reader" aria-hidden="true">
              <span className="pos-card-slot" />
            </div>

            {/* Active POS Touchscreen Display */}
            <main className="pos-screen" aria-label="Ilham Saputra POS Terminal">
              {/* Top Status Bar */}
              <div className="pos-status-bar">
                <span className="pos-status-clock">{clock}</span>

                {music &&
                  (music.isPlaying || music.currentTime > 0) &&
                  activeApp !== 'home' &&
                  activeApp !== 'player' && (
                    <div className="pos-status-music" role="region" aria-label="Background music">
                      <button
                        type="button"
                        className="pos-status-music-open"
                        onClick={() => onOpenApp('player')}
                        title={t.titles.player}
                      >
                        <span className={`pos-status-dot ${music.isPlaying ? 'is-live' : ''}`} aria-hidden="true" />
                        <span className="pos-status-track">
                          {music.activeTrack.title} · {music.activeTrack.artist}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="pos-status-music-btn"
                        onClick={() => {
                          sound?.tap();
                          music.togglePlay();
                        }}
                        aria-label={music.isPlaying ? 'Pause music' : 'Resume music'}
                      >
                        {music.isPlaying ? '❚❚' : '▶'}
                      </button>
                    </div>
                  )}

                <span className="pos-status-wifi" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M12 18.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5Zm-4.95-2.6a7 7 0 0 1 9.9 0l-1.5 1.5a4.9 4.9 0 0 0-6.9 0l-1.5-1.5Zm-3.2-3.2a11.5 11.5 0 0 1 16.3 0l-1.5 1.5a9.4 9.4 0 0 0-13.3 0l-1.5-1.5Zm-3.1-3.1a16 16 0 0 1 22.5 0l-1.5 1.5a13.9 13.9 0 0 0-19.5 0l-1.5-1.5Z" />
                  </svg>
                </span>
              </div>

              {/* Centered App Title Bar */}
              <header className="pos-title-bar">
                <h1 className="pos-title-text">{title}</h1>
              </header>

              {/* Main App Screen Content */}
              <div className="pos-viewport">
                {isBootingMark ? (
                  <div className="pos-splash-mark" aria-live="polite">
                    <IlhamMark className="pos-splash-svg" color="currentColor" />
                  </div>
                ) : (
                  children
                )}
              </div>

              {/* Bottom Tactile POS Navigation Keys (< Back | ○ Home) */}
              <nav className="pos-nav-bar" aria-label="POS terminal controls">
                <button
                  type="button"
                  className={`pos-key ${!canGoBack ? 'is-dimmed' : ''}`}
                  onClick={onBack}
                  disabled={!canGoBack}
                  aria-disabled={!canGoBack}
                  aria-label={t.nav.back}
                  title={t.nav.back}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="pos-key"
                  onClick={onHome}
                  aria-label={t.nav.home}
                  title={t.nav.home}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <circle cx="12" cy="12" r="6.5" />
                  </svg>
                </button>
              </nav>
            </main>
          </div>

          {/* Desktop Angled Black Pedestal Stand */}
          <div className="pos-stand" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
