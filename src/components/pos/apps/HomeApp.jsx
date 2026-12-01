import {
  AboutIcon,
  ContactIcon,
  InventoryIcon,
  PrivacyIcon,
  ProjectsIcon,
  SettingsIcon,
  ThreeDIcon,
} from '../AppIcons';
import { PROFILE } from '../../../data/portfolioData';

export default function HomeApp({
  theme,
  reducedMotion,
  showToast,
  onDismissToast,
  onOpenApp,
}) {
  const dark = theme === 'dark';

  const apps = [
    {
      id: 'projects',
      label: 'Projects',
      icon: <ProjectsIcon dark={dark} reducedMotion={reducedMotion} />,
    },
    {
      id: '3d',
      label: '3D',
      icon: <ThreeDIcon />,
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: <InventoryIcon dark={dark} />,
    },
    {
      id: 'about',
      label: 'About',
      icon: <AboutIcon dark={dark} />,
    },
    {
      id: 'contact',
      label: 'Contact',
      icon: <ContactIcon dark={dark} />,
    },
    {
      id: 'privacy',
      label: 'Privacy',
      icon: <PrivacyIcon dark={dark} />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <SettingsIcon dark={dark} />,
    },
  ];

  return (
    <div className="pos-home">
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
                aria-label="Dismiss notice"
              >
                ×
              </button>
            </div>
          </div>
          <div className="pos-toast-title">Everything here is an app</div>
          <div className="pos-toast-body">
            Select projects to print a receipt, explore 3D, or inspect tools and contact.
          </div>
        </div>
      )}

      {/* Crumpled thermal-paper welcome banner matching amuleeuw.com */}
      <div className="pos-banner" aria-label="Welcome banner">
        <div className="pos-banner-paper">
          <div className="pos-banner-title">{PROFILE.handle.toUpperCase()}</div>
          <div className="pos-banner-sub">THANK YOU FOR VISITING</div>
        </div>
      </div>

      {/* 7-app POS Launcher Grid (Spaza & Inquire omitted per user request) */}
      <div className="pos-grid" role="list" aria-label="Portfolio apps">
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
    </div>
  );
}
