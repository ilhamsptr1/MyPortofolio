export default function SettingsApp({
  theme,
  themeSource,
  onSetTheme,
  soundEnabled,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion,
  handCursor,
  onToggleHandCursor,
  sound,
}) {
  return (
    <div className="pos-app pos-settings">
      <div className="pos-settings-inner">
        {/* Mood (Dark / Light swatches matching 17_desktop_settings.png) */}
        <section className="pos-set-block">
          <div className="pos-set-title">Mood</div>
          <p className="pos-set-sub">
            {themeSource === 'system'
              ? 'Follows your device until you pick one'
              : theme === 'dark'
              ? 'Dark'
              : 'Light'}
          </p>

          <div className="pos-mood-row" role="radiogroup" aria-label="Color mood">
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'dark'}
              className={`pos-mood-opt ${theme === 'dark' ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                onSetTheme('dark');
              }}
            >
              <span className="pos-mood-swatch pos-mood-dark">Aa</span>
              <span className="pos-mood-lbl">Dark</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={theme === 'light'}
              className={`pos-mood-opt ${theme === 'light' ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                onSetTheme('light');
              }}
            >
              <span className="pos-mood-swatch pos-mood-light">Aa</span>
              <span className="pos-mood-lbl">Light</span>
            </button>
          </div>
        </section>

        {/* Sound effects */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">Sound effects</div>
            <p className="pos-set-sub">Tactile clicks, chimes, and receipt printer feedback.</p>
          </div>
          <button
            type="button"
            className={`pos-toggle-pill ${soundEnabled ? 'is-on' : ''}`}
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
          >
            {soundEnabled ? 'On' : 'Off'}
          </button>
        </section>

        {/* Reduced motion */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">Reduced motion</div>
            <p className="pos-set-sub">Use when power saving for best experience.</p>
          </div>
          <button
            type="button"
            className={`pos-toggle-pill ${reducedMotion ? 'is-on' : ''}`}
            aria-pressed={reducedMotion}
            onClick={() => {
              sound.tap();
              onToggleReducedMotion();
            }}
          >
            {reducedMotion ? 'On' : 'Off'}
          </button>
        </section>

        {/* Custom hand cursor (desktop only) */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">Hand pointer cursor</div>
            <p className="pos-set-sub">Illustrated pointer on desktop screens.</p>
          </div>
          <button
            type="button"
            className={`pos-toggle-pill ${handCursor ? 'is-on' : ''}`}
            aria-pressed={handCursor}
            onClick={() => {
              sound.tap();
              onToggleHandCursor();
            }}
          >
            {handCursor ? 'On' : 'Off'}
          </button>
        </section>
      </div>
    </div>
  );
}
