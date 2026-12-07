import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BootScreen from './components/pos/BootScreen';
import HandCursor from './components/pos/HandCursor';
import PosShell from './components/pos/PosShell';
import HomeApp from './components/pos/apps/HomeApp';
import { TRANSLATIONS } from './data/i18n';
import { useGlobalMusicPlayer } from './hooks/useGlobalMusicPlayer';
import { createSoundPlayer } from './utils/posSound';

const AboutApp = lazy(() => import('./components/pos/apps/AboutApp'));
const CalculatorApp = lazy(() => import('./components/pos/apps/CalculatorApp'));
const ContactApp = lazy(() => import('./components/pos/apps/ContactApp'));
const FilesApp = lazy(() => import('./components/pos/apps/FilesApp'));
const GamesApp = lazy(() => import('./components/pos/apps/GamesApp'));
const InventoryApp = lazy(() => import('./components/pos/apps/InventoryApp'));
const MediaPlayerApp = lazy(() => import('./components/pos/apps/MediaPlayerApp'));
const NotesApp = lazy(() => import('./components/pos/apps/NotesApp'));
const PaintApp = lazy(() => import('./components/pos/apps/PaintApp'));
const PrivacyApp = lazy(() => import('./components/pos/apps/PrivacyApp'));
const ProjectsApp = lazy(() => import('./components/pos/apps/ProjectsApp'));
const ResumeApp = lazy(() => import('./components/pos/apps/ResumeApp'));
const SettingsApp = lazy(() => import('./components/pos/apps/SettingsApp'));
const SystemApp = lazy(() => import('./components/pos/apps/SystemApp'));
const TerminalApp = lazy(() => import('./components/pos/apps/TerminalApp'));
const ThreeDApp = lazy(() => import('./components/pos/apps/ThreeDApp'));
const LivePreviewModal = lazy(() => import('./components/pos/LivePreviewModal'));
const PlainPageModal = lazy(() => import('./components/pos/PlainPageModal'));
const Portfolio3DSpace = lazy(() => import('./components/pos/apps/Portfolio3DSpace'));

const VALID_APPS = new Set([
  'home',
  'projects',
  '3d',
  'inventory',
  'resume',
  'about',
  'contact',
  'privacy',
  'settings',
  'terminal',
  'paint',
  'notes',
  'calc',
  'games',
  'files',
  'system',
  'player',
]);

const STORAGE_KEYS = {
  theme: 'ilham_pos_theme_v1',
  wallpaper: 'ilham_pos_wall_v1',
  lang: 'ilham_pos_lang_v1',
  sound: 'ilham_pos_sound_v1',
  reducedMotion: 'ilham_pos_rm_v1',
  handCursor: 'ilham_pos_cursor_v1',
  bootedSession: 'ilham_pos_booted_v1',
};

const VALID_WALLPAPERS = new Set(['olive', 'charcoal', 'sand', 'slate']);

const WALLPAPER_THEME_COLORS = {
  olive: '#c4c170',
  charcoal: '#1f2024',
  sand: '#d8ccb8',
  slate: '#263244',
};

function readInitialWallpaper() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.wallpaper);
    if (saved && VALID_WALLPAPERS.has(saved)) return saved;
  } catch {
    // Ignore storage read error
  }
  return 'olive';
}

function readInitialBooted() {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.bootedSession) === '1';
  } catch {
    return false;
  }
}

function readInitialAppFromPath() {
  if (typeof window === 'undefined') return 'home';
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return VALID_APPS.has(seg) ? seg : 'home';
}

function readInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark') {
      return { theme: saved, source: 'user' };
    }
  } catch {
    // Fallback to light default
  }
  return { theme: 'light', source: 'system' };
}

function readInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // Ignore storage read error
  }
  return 'en';
}

function readBoolPref(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // Ignore storage read failure
  }
  return fallback;
}

export default function App() {
  const initialTheme = useMemo(readInitialTheme, []);
  const [booted, setBooted] = useState(readInitialBooted);
  const [bootMarkActive, setBootMarkActive] = useState(false);
  const [activeApp, setActiveApp] = useState(readInitialAppFromPath);
  const [subView, setSubView] = useState(null);
  const [showToast, setShowToast] = useState(true);
  const [in3DSpace, setIn3DSpace] = useState(false);
  const [previewProject, setPreviewProject] = useState(null);
  const [plainOpen, setPlainOpen] = useState(false);

  const [theme, setThemeState] = useState(initialTheme.theme);
  const [themeSource, setThemeSource] = useState(initialTheme.source);
  const [wallpaper, setWallpaperState] = useState(readInitialWallpaper);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [lang, setLangState] = useState(readInitialLang);
  const [soundEnabled, setSoundEnabled] = useState(() => readBoolPref(STORAGE_KEYS.sound, true));
  const [muted, setMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    const prefersRM =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return readBoolPref(STORAGE_KEYS.reducedMotion, prefersRM);
  });
  const [handCursor, setHandCursor] = useState(() => readBoolPref(STORAGE_KEYS.handCursor, true));

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const soundGateRef = useRef(true);
  soundGateRef.current = soundEnabled && !muted;
  const sound = useMemo(() => createSoundPlayer(() => soundGateRef.current), []);
  const music = useGlobalMusicPlayer(muted || !soundEnabled);

  // Auto-dismiss welcome toast smoothly after 6.5s once booted
  useEffect(() => {
    if (!booted || !showToast) return;
    const timer = setTimeout(() => setShowToast(false), 6500);
    return () => clearTimeout(timer);
  }, [booted, showToast]);

  // Keep document title, html lang, & theme-color meta synchronized
  useEffect(() => {
    const label = t.titles[activeApp] || t.titles.home;
    document.title = `${label} | Ilham Saputra`;
    document.documentElement.lang = lang;
  }, [activeApp, lang, t]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', WALLPAPER_THEME_COLORS[wallpaper] || '#c4c170');
    }
  }, [wallpaper]);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setActiveApp(readInitialAppFromPath());
      setSubView(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const pushAppRoute = useCallback((appId) => {
    const nextPath = appId === 'home' ? '/' : `/${appId}`;
    if (window.location.pathname !== nextPath) {
      try {
        window.history.pushState({ app: appId }, '', nextPath);
      } catch {
        // Ignore history restrictions
      }
    }
  }, []);

  const handleEnterSite = useCallback(() => {
    sound.boot();
    setBooted(true);
    try {
      sessionStorage.setItem(STORAGE_KEYS.bootedSession, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
    if (!reducedMotion) {
      setBootMarkActive(true);
      setTimeout(() => setBootMarkActive(false), 680);
    }
  }, [reducedMotion, sound]);

  const handleOpenApp = useCallback(
    (appId) => {
      if (!VALID_APPS.has(appId)) return;
      sound.open();
      setActiveApp(appId);
      setSubView(null);
      pushAppRoute(appId);
    },
    [pushAppRoute, sound]
  );

  const handleHome = useCallback(() => {
    if (in3DSpace) setIn3DSpace(false);
    if (activeApp !== 'home' || subView !== null) {
      sound.back();
    }
    setActiveApp('home');
    setSubView(null);
    pushAppRoute('home');
  }, [activeApp, in3DSpace, pushAppRoute, sound, subView]);

  const handleBack = useCallback(() => {
    if (previewProject) {
      sound.back();
      setPreviewProject(null);
      return;
    }
    if (in3DSpace) {
      sound.back();
      setIn3DSpace(false);
      return;
    }
    if (subView) {
      sound.back();
      setSubView(null);
      return;
    }
    if (activeApp !== 'home') {
      sound.back();
      setActiveApp('home');
      pushAppRoute('home');
    }
  }, [activeApp, in3DSpace, previewProject, pushAppRoute, sound, subView]);

  // Global Escape key pops nested views smoothly
  useEffect(() => {
    if (!booted) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !previewProject && !in3DSpace && !plainOpen) {
        if (subView) {
          setSubView(null);
        } else if (activeApp !== 'home') {
          setActiveApp('home');
          pushAppRoute('home');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeApp, booted, in3DSpace, plainOpen, previewProject, pushAppRoute, subView]);

  const handleSetTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme);
    setThemeSource('user');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleSetWallpaper = useCallback((nextWall) => {
    if (!VALID_WALLPAPERS.has(nextWall)) return;
    setWallpaperState(nextWall);
    try {
      localStorage.setItem(STORAGE_KEYS.wallpaper, nextWall);
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleInstallPwa = useCallback(async () => {
    if (!installPrompt) return;
    try {
      installPrompt.prompt();
      await installPrompt.userChoice;
    } catch {
      // Ignore canceled prompt
    }
    setInstallPrompt(null);
  }, [installPrompt]);

  const handleSetLang = useCallback((nextLang) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(STORAGE_KEYS.lang, nextLang);
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.sound, String(next));
      } catch {
        // Ignore
      }
      if (next && !muted) {
        setTimeout(() => sound.tap(), 10);
      }
      return next;
    });
  }, [muted, sound]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (!next && soundEnabled) {
        setTimeout(() => sound.tap(), 10);
      }
      return next;
    });
  }, [sound, soundEnabled]);

  const handleToggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.reducedMotion, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleToggleHandCursor = useCallback(() => {
    setHandCursor((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.handCursor, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const renderActiveApp = () => {
    switch (activeApp) {
      case 'projects':
        return (
          <ProjectsApp
            sound={sound}
            subView={subView}
            onSetSubView={setSubView}
            onOpenPreview={setPreviewProject}
            lang={lang}
            t={t}
          />
        );
      case '3d':
        return <ThreeDApp sound={sound} onWalkIn={() => setIn3DSpace(true)} t={t} />;
      case 'inventory':
        return (
          <InventoryApp
            sound={sound}
            subView={subView}
            onSetSubView={setSubView}
            lang={lang}
            t={t}
          />
        );
      case 'resume':
        return <ResumeApp sound={sound} onOpenApp={handleOpenApp} t={t} />;
      case 'about':
        return <AboutApp onOpenApp={handleOpenApp} t={t} />;
      case 'contact':
        return <ContactApp sound={sound} subView={subView} onSetSubView={setSubView} t={t} />;
      case 'privacy':
        return <PrivacyApp t={t} />;
      case 'terminal':
        return (
          <TerminalApp
            sound={sound}
            onOpenApp={handleOpenApp}
            onOpenPreview={setPreviewProject}
            t={t}
          />
        );
      case 'paint':
        return <PaintApp sound={sound} t={t} />;
      case 'notes':
        return <NotesApp sound={sound} t={t} />;
      case 'calc':
        return <CalculatorApp sound={sound} t={t} />;
      case 'games':
        return <GamesApp sound={sound} t={t} />;
      case 'files':
        return (
          <FilesApp
            sound={sound}
            onOpenApp={handleOpenApp}
            onOpenPreview={setPreviewProject}
            t={t}
          />
        );
      case 'system':
        return (
          <SystemApp
            sound={sound}
            reducedMotion={reducedMotion}
            onOpenApp={handleOpenApp}
            t={t}
          />
        );
      case 'player':
        return (
          <MediaPlayerApp
            music={music}
            sound={sound}
            muted={muted || !soundEnabled}
            reducedMotion={reducedMotion}
            t={t}
          />
        );
      case 'settings':
        return (
          <SettingsApp
            theme={theme}
            themeSource={themeSource}
            onSetTheme={handleSetTheme}
            wallpaper={wallpaper}
            onSetWallpaper={handleSetWallpaper}
            canInstallPwa={Boolean(installPrompt)}
            onInstallPwa={handleInstallPwa}
            lang={lang}
            onSetLang={handleSetLang}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={handleToggleReducedMotion}
            handCursor={handCursor}
            onToggleHandCursor={handleToggleHandCursor}
            sound={sound}
            t={t}
          />
        );
      default:
        return (
          <HomeApp
            theme={theme}
            reducedMotion={reducedMotion}
            showToast={showToast}
            onDismissToast={() => {
              sound.tap();
              setShowToast(false);
            }}
            onOpenApp={handleOpenApp}
            music={music}
            sound={sound}
            t={t}
          />
        );
    }
  };

  return (
    <>
      <button
        type="button"
        id="read-link"
        className="pos-skip-link"
        onClick={() => setPlainOpen(true)}
      >
        {t.nav.skip}
      </button>

      <HandCursor enabled={handCursor && !reducedMotion && !in3DSpace} />

      {!booted && <BootScreen onEnter={handleEnterSite} reducedMotion={reducedMotion} t={t} />}

      <PosShell
        title={t.titles[activeApp] || t.titles.home}
        activeApp={activeApp}
        theme={theme}
        wallpaper={wallpaper}
        reducedMotion={reducedMotion}
        muted={muted || !soundEnabled}
        onToggleMute={handleToggleMute}
        onBack={handleBack}
        onHome={handleHome}
        onOpenApp={handleOpenApp}
        music={music}
        sound={sound}
        canGoBack={activeApp !== 'home' || Boolean(subView)}
        isBootingMark={bootMarkActive}
        t={t}
      >
        <Suspense
          fallback={
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '220px',
                fontSize: '13px',
                opacity: 0.65,
              }}
            >
              Loading...
            </div>
          }
        >
          {renderActiveApp()}
        </Suspense>
      </PosShell>

      {in3DSpace && (
        <Suspense
          fallback={
            <div className="pos-3d-loading" role="status">
              {t.threeD.loading}
            </div>
          }
        >
          <Portfolio3DSpace
            onExit={() => setIn3DSpace(false)}
            onOpenPreview={setPreviewProject}
            reducedMotion={reducedMotion}
            sound={sound}
            lang={lang}
            t={t}
          />
        </Suspense>
      )}

      {previewProject && (
        <Suspense fallback={null}>
          <LivePreviewModal
            project={previewProject}
            onClose={() => setPreviewProject(null)}
            sound={sound}
            t={t}
          />
        </Suspense>
      )}

      {plainOpen && (
        <Suspense fallback={null}>
          <PlainPageModal open={plainOpen} onClose={() => setPlainOpen(false)} lang={lang} t={t} />
        </Suspense>
      )}
    </>
  );
}
