export default function SettingsApp({
  theme,
  themeSource,
  onSetTheme,
  lang,
  onSetLang,
  soundEnabled,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion,
  handCursor,
  onToggleHandCursor,
  sound,
  t,
}) {
  return (
    <div className="pos-app pos-settings">
      <div className="pos-settings-inner">
        {/* Mood (Dark / Light swatches) */}
        <section className="pos-set-block">
          <div className="pos-set-title">{t.settings.mood}</div>
          <p className="pos-set-sub">
            {themeSource === 'system'
              ? t.settings.moodSystem
              : theme === 'dark'
              ? t.settings.dark
              : t.settings.light}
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
              <span className="pos-mood-lbl">{t.settings.dark}</span>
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
              <span className="pos-mood-lbl">{t.settings.light}</span>
            </button>
          </div>
        </section>

        {/* Language EN / ID */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">{t.settings.language}</div>
            <p className="pos-set-sub">{t.settings.languageSub}</p>
          </div>
          <div className="pos-lang-group" role="radiogroup" aria-label={t.settings.language}>
            <button
              type="button"
              role="radio"
              aria-checked={lang === 'en'}
              className={`pos-toggle-pill ${lang === 'en' ? 'is-on' : ''}`}
              onClick={() => {
                sound.tap();
                onSetLang('en');
              }}
            >
              EN
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={lang === 'id'}
              className={`pos-toggle-pill ${lang === 'id' ? 'is-on' : ''}`}
              onClick={() => {
                sound.tap();
                onSetLang('id');
              }}
            >
              ID
            </button>
          </div>
        </section>

        {/* Sound effects */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">{t.settings.sound}</div>
            <p className="pos-set-sub">{t.settings.soundSub}</p>
          </div>
          <button
            type="button"
            className={`pos-toggle-pill ${soundEnabled ? 'is-on' : ''}`}
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
          >
            {soundEnabled ? t.settings.on : t.settings.off}
          </button>
        </section>

        {/* Reduced motion */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">{t.settings.rm}</div>
            <p className="pos-set-sub">{t.settings.rmSub}</p>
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
            {reducedMotion ? t.settings.on : t.settings.off}
          </button>
        </section>

        {/* Custom hand cursor (desktop only) */}
        <section className="pos-set-row">
          <div>
            <div className="pos-set-title">{t.settings.cursor}</div>
            <p className="pos-set-sub">{t.settings.cursorSub}</p>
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
            {handCursor ? t.settings.on : t.settings.off}
          </button>
        </section>
      </div>
    </div>
  );
}
