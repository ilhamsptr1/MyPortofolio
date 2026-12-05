const WALLPAPERS = [
  { id: 'olive', preview: 'radial-gradient(circle at 35% 30%, #cfcc7b, #b5b262)' },
  { id: 'charcoal', preview: 'radial-gradient(circle at 35% 30%, #34363c, #17181b)' },
  { id: 'sand', preview: 'radial-gradient(circle at 35% 30%, #ede4d5, #cbbda6)' },
  { id: 'slate', preview: 'radial-gradient(circle at 35% 30%, #3d4e66, #1d2736)' },
];

export default function SettingsApp({
  theme,
  themeSource,
  onSetTheme,
  wallpaper = 'olive',
  onSetWallpaper,
  canInstallPwa,
  onInstallPwa,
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

        {/* Studio Wallpaper Backdrop */}
        <section className="pos-set-block">
          <div className="pos-set-title">{t.settings.wallpaper}</div>
          <p className="pos-set-sub">{t.settings.wallpaperSub}</p>

          <div className="pos-wall-row" role="radiogroup" aria-label={t.settings.wallpaper}>
            {WALLPAPERS.map((w) => (
              <button
                key={w.id}
                type="button"
                role="radio"
                aria-checked={wallpaper === w.id}
                className={`pos-wall-opt ${wallpaper === w.id ? 'is-active' : ''}`}
                onClick={() => {
                  sound.tap();
                  onSetWallpaper?.(w.id);
                }}
              >
                <span className="pos-wall-swatch" style={{ background: w.preview }} />
                <span className="pos-wall-lbl">{t.settings.wallpapers[w.id]}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Install PWA App (shown when browser supports install prompt) */}
        {canInstallPwa && (
          <section className="pos-set-row">
            <div>
              <div className="pos-set-title">{t.settings.installApp}</div>
              <p className="pos-set-sub">{t.settings.installSub}</p>
            </div>
            <button
              type="button"
              className="pos-toggle-pill is-on"
              onClick={() => {
                sound.open();
                onInstallPwa?.();
              }}
            >
              {t.settings.installBtn}
            </button>
          </section>
        )}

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
