import {
  AboutIcon,
  CalcIcon,
  ContactIcon,
  FilesIcon,
  GamesIcon,
  InventoryIcon,
  NotesIcon,
  PaintIcon,
  PlayerIcon,
  PrivacyIcon,
  ProjectsIcon,
  ResumeIcon,
  SettingsIcon,
  SystemIcon,
  TerminalIcon,
  ThreeDIcon,
} from '../AppIcons';
import { PROFILE } from '../../../data/portfolioData';

export default function HomeApp({
  theme,
  reducedMotion,
  showToast,
  onDismissToast,
  onOpenApp,
  music,
  sound,
  t,
}) {
  const dark = theme === 'dark';
  const progressPct = music?.duration
    ? Math.min(100, Math.max(0, (music.currentTime / music.duration) * 100))
    : 0;

  const apps = [
    {
      id: 'projects',
      label: t.home.apps.projects,
      icon: <ProjectsIcon dark={dark} reducedMotion={reducedMotion} />,
    },
    {
      id: '3d',
      label: t.home.apps['3d'],
      icon: <ThreeDIcon />,
    },
    {
      id: 'inventory',
      label: t.home.apps.inventory,
      icon: <InventoryIcon dark={dark} />,
    },
    {
      id: 'resume',
      label: t.home.apps.resume,
      icon: <ResumeIcon dark={dark} />,
    },
    {
      id: 'about',
      label: t.home.apps.about,
      icon: <AboutIcon dark={dark} />,
    },
    {
      id: 'contact',
      label: t.home.apps.contact,
      icon: <ContactIcon dark={dark} />,
    },
    {
      id: 'privacy',
      label: t.home.apps.privacy,
      icon: <PrivacyIcon dark={dark} />,
    },
    {
      id: 'settings',
      label: t.home.apps.settings,
      icon: <SettingsIcon dark={dark} />,
    },
    {
      id: 'terminal',
      label: t.home.apps.terminal,
      icon: <TerminalIcon dark={dark} />,
    },
    {
      id: 'paint',
      label: t.home.apps.paint,
      icon: <PaintIcon dark={dark} />,
    },
    {
      id: 'notes',
      label: t.home.apps.notes,
      icon: <NotesIcon dark={dark} />,
    },
    {
      id: 'calc',
      label: t.home.apps.calc,
      icon: <CalcIcon dark={dark} />,
    },
    {
      id: 'games',
      label: t.home.apps.games,
      icon: <GamesIcon dark={dark} />,
    },
    {
      id: 'files',
      label: t.home.apps.files,
      icon: <FilesIcon dark={dark} />,
    },
    {
      id: 'system',
      label: t.home.apps.system,
      icon: <SystemIcon dark={dark} />,
    },
    {
      id: 'player',
      label: t.home.apps.player,
      icon: <PlayerIcon dark={dark} />,
    },
  ];

  return (
    <div className="pos-home">
      {/* Crumpled thermal-paper welcome banner with instant role identity */}
      <div className="pos-banner" aria-label="Welcome banner">
        <div className="pos-banner-paper">
          <div className="pos-banner-title">{PROFILE.handle.toUpperCase()}</div>
          <div className="pos-banner-role">{t.home.bannerRole}</div>
          <div className="pos-banner-sub">{t.home.bannerThanks}</div>
        </div>
      </div>

      {/* Symmetrical 16-app POS Launcher Grid (4x4 Desktop & Mobile) */}
      <div className="pos-grid" role="group" aria-label="Portfolio apps">
        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            className="pos-tile"
            onClick={() => onOpenApp(app.id)}
            aria-label={`Open ${app.label}`}
          >
            <span className="pos-tile-icon">{app.icon}</span>
            <span className="pos-tile-label">{app.label}</span>
          </button>
        ))}
      </div>

      {/* Compact OS-Level Now Playing Mini-Bar */}
      {music && (
        <div
          className={`pos-now-bar ${music.isPlaying ? 'is-playing' : ''}`}
          role="region"
          aria-label="Now Playing"
        >
          <div className="pos-now-progress" aria-hidden="true">
            <span style={{ width: `${progressPct}%` }} />
          </div>

          <button
            type="button"
            className="pos-now-info"
            onClick={() => onOpenApp('player')}
            title={t.titles.player}
          >
            <span className="pos-now-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="pos-now-text">
              <strong>{music.activeTrack.title}</strong>
              <span>
                {music.isLoading
                  ? t.win.player.loading
                  : `${music.activeTrack.artist} · ${music.isPlaying ? t.win.player.playing : t.win.player.playlist}`}
              </span>
            </span>
          </button>

          <div className="pos-now-controls">
            <button
              type="button"
              className="pos-now-btn"
              onClick={() => {
                sound.tap();
                music.stepTrack(-1);
              }}
              aria-label="Previous track"
            >
              ⏮
            </button>
            <button
              type="button"
              className="pos-now-btn is-play"
              disabled={music.isLoading}
              onClick={() => {
                sound.tap();
                music.togglePlay();
              }}
              aria-label={music.isPlaying ? 'Pause' : 'Play'}
            >
              {music.isPlaying ? '❚❚' : '▶'}
            </button>
            <button
              type="button"
              className="pos-now-btn"
              onClick={() => {
                sound.tap();
                music.stepTrack(1);
              }}
              aria-label="Next track"
            >
              ⏭
            </button>
          </div>
        </div>
      )}

      {/* Non-overlapping bottom frosted toast notification */}
      {showToast && (
        <div className="pos-toast" role="status" aria-live="polite">
          <div className="pos-toast-top">
            <span className="pos-toast-domain">{PROFILE.handle.toUpperCase()}</span>
            <div className="pos-toast-meta">
              <span>now</span>
              <button
                type="button"
                className="pos-toast-close"
                onClick={onDismissToast}
                aria-label={t.home.dismiss}
              >
                ×
              </button>
            </div>
          </div>
          <div className="pos-toast-title">{t.home.toastTitle}</div>
          <div className="pos-toast-body">{t.home.toastBody}</div>
        </div>
      )}
    </div>
  );
}
