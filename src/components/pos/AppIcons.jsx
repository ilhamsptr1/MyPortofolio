import { useEffect, useId, useState } from 'react';
import { PROFILE, PROJECTS } from '../../data/portfolioData';
import QrCodeSvg from './QrCodeSvg';

export function IlhamMark({ className = '', color = 'currentColor' }) {
  const maskId = useId();
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <mask id={maskId}>
          <rect x="6" y="6" width="68" height="68" rx="12" fill="#ffffff" />
          <text
            x="40"
            y="36.5"
            textAnchor="middle"
            fill="#000000"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="22.5"
            letterSpacing="1.4"
          >
            ILH
          </text>
          <text
            x="40"
            y="60"
            textAnchor="middle"
            fill="#000000"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontSize="22.5"
            letterSpacing="1.4"
          >
            AM.
          </text>
        </mask>
      </defs>
      <rect
        x="6"
        y="6"
        width="68"
        height="68"
        rx="12"
        fill={color}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

export function ProjectsIcon({ dark, reducedMotion }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const t = setInterval(() => {
      setIdx((n) => (n + 1) % 4);
    }, 2600);
    return () => clearInterval(t);
  }, [reducedMotion]);

  const badges = [
    { bg: '#0c52ff', fg: '#ffffff', top: 'PROJECT', bot: 'ARCHIVE' },
    { bg: '#e50914', fg: '#ffffff', top: 'IMOVIE', bot: 'STREAM' },
    { bg: '#16a34a', fg: '#ffffff', top: 'IMUSIC', bot: 'HI-FI' },
    { bg: '#141413', fg: '#f8e71c', top: `${PROJECTS.length} LIVE`, bot: 'WEB APPS' },
  ];

  const active = badges[idx];

  if (!dark && idx === 3) {
    return (
      <span className="pos-icon-box pos-icon-img-wrap">
        <img
          src={PROJECTS[0].thumb}
          alt=""
          width="76"
          height="76"
          className="pos-icon-img"
        />
      </span>
    );
  }

  return (
    <span
      className="pos-icon-box pos-icon-proj"
      style={{ background: active.bg, color: active.fg }}
      aria-hidden="true"
    >
      <span className="pos-icon-proj-top">{active.top}</span>
      <span className="pos-icon-proj-bot">{active.bot}</span>
    </span>
  );
}

export function ThreeDIcon() {
  return (
    <span className="pos-icon-box pos-icon-3d">
      <svg viewBox="0 0 76 76" width="76" height="76" aria-hidden="true">
        {/* Top-down miniature architectural studio room like amuleeuw.com's 3D icon */}
        <rect width="76" height="76" fill="#c7c270" />
        <rect x="11" y="11" width="54" height="54" fill="#d9d594" stroke="#8c8848" strokeWidth="1.5" />
        {/* Floor tile grid */}
        <path
          d="M20 11 V65 M29 11 V65 M38 11 V65 M47 11 V65 M56 11 V65 M11 20 H65 M11 29 H65 M11 38 H65 M11 47 H65 M11 56 H65"
          stroke="#9e9a62"
          strokeWidth="0.7"
          opacity="0.7"
        />
        {/* Studio desk + POS terminal top-down */}
        <rect x="20" y="42" width="16" height="22" rx="1.5" fill="#18191a" />
        <rect x="23" y="46" width="10" height="8" rx="1" fill="#3a3d40" />
        {/* Shelf / monitor wall top */}
        <rect x="30" y="11" width="16" height="6" fill="#f3f3ee" stroke="#5b5940" strokeWidth="1" />
        {/* Side table right */}
        <rect x="57" y="25" width="7" height="22" rx="1" fill="#e6e4dc" stroke="#858152" strokeWidth="1" />
        {/* Accent posters */}
        <rect x="12" y="46" width="4" height="10" fill="#d92300" />
        <rect x="12" y="34" width="4" height="8" fill="#0b57ff" />
      </svg>
    </span>
  );
}

export function InventoryIcon({ dark }) {
  return (
    <span
      className="pos-icon-box pos-icon-qr"
      style={{
        background: dark ? '#0b57ff' : '#ffffff',
      }}
    >
      <QrCodeSvg
        size={48}
        fg={dark ? '#ffffff' : '#141414'}
        bg="transparent"
        label=""
      />
    </span>
  );
}

export function AboutIcon({ dark }) {
  return (
    <span className={`pos-icon-box pos-icon-about ${dark ? 'is-dark' : 'is-light'}`}>
      <img
        src={PROFILE.aboutIcon}
        alt=""
        width="88"
        height="88"
        decoding="async"
        className="pos-icon-img"
      />
    </span>
  );
}

export function ContactIcon({ dark }) {
  return (
    <span
      className="pos-icon-box pos-icon-contact"
      style={{ background: dark ? '#38cfff' : '#ffffff' }}
    >
      <svg viewBox="0 0 76 76" width="76" height="76" aria-hidden="true">
        {/* Expressive upright ink hand matching amuleeuw.com's Contact tile */}
        <path
          d="M27 72 L24 55 L17 44 C15.2 41.2 17.4 38 20.5 39.6 L27 44 L25.5 23 C25.3 19.8 29.8 19.2 30.6 22.4 L33.5 37 L34.2 17 C34.3 13.8 39 13.8 39.2 17 L40.5 36.5 L43.5 19.5 C44 16.5 48.5 17.2 48.2 20.4 L46.8 38.5 L51.5 26 C52.7 23.2 56.8 24.8 55.6 28 L49 52 L45 72 Z"
          fill={dark ? '#d18d67' : '#ffffff'}
          stroke="#141414"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M30 47 C34 45 41 45 45 49 M32 54 C35 52 40 53 43 56 M29 38 L33 37 M37 36 L41 36 M44 38 L47 38"
          stroke="#141414"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </span>
  );
}

export function PrivacyIcon({ dark }) {
  return (
    <span
      className="pos-icon-box pos-icon-privacy"
      style={{ background: dark ? '#ffe84d' : '#ffffff' }}
      aria-hidden="true"
    >
      <span
        className="pos-icon-privacy-card"
        style={{
          background: dark ? '#0b57ff' : '#181818',
          color: '#ffffff',
        }}
      >
        <span>COME SEE</span>
        <span>THE</span>
        <span>PRIVACY</span>
        <span>POLICY</span>
      </span>
    </span>
  );
}

export function ResumeIcon({ dark }) {
  return (
    <span
      className="pos-icon-box pos-icon-resume"
      style={{ background: dark ? '#ff6b35' : '#ffffff' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <rect
          x="18"
          y="13"
          width="40"
          height="50"
          rx="5"
          fill={dark ? '#ffffff' : '#141414'}
        />
        <text
          x="38"
          y="33"
          textAnchor="middle"
          fill={dark ? '#141414' : '#ffffff'}
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="900"
          fontSize="14"
          letterSpacing="0.8"
        >
          CV
        </text>
        <rect x="25" y="40" width="26" height="3.2" rx="1.6" fill={dark ? '#141414' : '#ffffff'} opacity="0.85" />
        <rect x="25" y="47" width="20" height="3.2" rx="1.6" fill={dark ? '#141414' : '#ffffff'} opacity="0.65" />
        <rect x="25" y="54" width="15" height="3.2" rx="1.6" fill={dark ? '#141414' : '#ffffff'} opacity="0.5" />
      </svg>
    </span>
  );
}

export function SettingsIcon({ dark }) {
  return (
    <span
      className="pos-icon-box pos-icon-settings"
      style={{ background: dark ? '#18b56b' : '#ffffff' }}
    >
      <span
        className="pos-icon-switch"
        style={{ background: dark ? '#f39c12' : '#737370' }}
      >
        <span
          className="pos-icon-switch-knob"
          style={{
            background: dark ? '#e42500' : '#141414',
            transform: dark ? 'translateX(0px)' : 'translateX(0px)',
          }}
        />
      </span>
    </span>
  );
}

export function TerminalIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#0f172a' : '#141517' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <rect x="8" y="10" width="60" height="10" rx="2" fill="#272a30" />
        <circle cx="15" cy="15" r="2.2" fill="#ef4444" />
        <circle cx="23" cy="15" r="2.2" fill="#eab308" />
        <circle cx="31" cy="15" r="2.2" fill="#22c55e" />
        <path
          d="M17 34 L29 43 L17 52"
          fill="none"
          stroke="#4ade80"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="35" y="48" width="18" height="4.2" rx="1.5" fill="#f1f5f9" />
      </svg>
    </span>
  );
}

export function PaintIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#262522' : '#ffffff' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <path
          d="M38 14 C23 14 13 24 13 38 C13 51 23 61 36 61 C41 61 44 58 44 54 C44 51 42 49 44 47 C46 45 50 46 54 45 C60 44 63 39 63 33 C63 22 52 14 38 14 Z"
          fill={dark ? '#f3efe6' : '#f4efe2'}
          stroke="#141414"
          strokeWidth="2.4"
        />
        <circle cx="25" cy="34" r="4.5" fill="#c82000" />
        <circle cx="34" cy="24" r="4.5" fill="#0c52ff" />
        <circle cx="47" cy="25" r="4.5" fill="#16a34a" />
        <circle cx="53" cy="35" r="4.2" fill="#eab308" />
        <circle cx="29" cy="48" r="4.2" fill="#141414" />
      </svg>
    </span>
  );
}

export function NotesIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#facc15' : '#fef3c7' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <rect x="16" y="13" width="44" height="50" rx="5" fill="#ffffff" stroke="#141414" strokeWidth="2.2" />
        <rect x="16" y="13" width="44" height="11" rx="4" fill="#d97706" stroke="#141414" strokeWidth="2.2" />
        <line x1="24" y1="34" x2="52" y2="34" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="24" y1="43" x2="48" y2="43" stroke="#595959" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="24" y1="52" x2="42" y2="52" stroke="#595959" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function CalcIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#2c2f36' : '#222428' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <rect x="15" y="13" width="46" height="15" rx="3" fill="#9fb89f" />
        <text x="56" y="24.5" textAnchor="end" fontFamily="monospace" fontWeight="700" fontSize="11" fill="#141414">128</text>
        <rect x="15" y="34" width="12" height="11" rx="2.5" fill="#e5e7eb" />
        <rect x="32" y="34" width="12" height="11" rx="2.5" fill="#e5e7eb" />
        <rect x="49" y="34" width="12" height="11" rx="2.5" fill="#e5e7eb" />
        <rect x="15" y="50" width="12" height="11" rx="2.5" fill="#e5e7eb" />
        <rect x="32" y="50" width="12" height="11" rx="2.5" fill="#e5e7eb" />
        <rect x="49" y="50" width="12" height="11" rx="2.5" fill="#c82000" />
      </svg>
    </span>
  );
}

export function GamesIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#c82000' : '#ffffff' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <rect x="14" y="14" width="48" height="48" rx="8" fill={dark ? '#141414' : '#f1f0ec'} stroke="#141414" strokeWidth="2.2" />
        <circle cx="38" cy="39" r="11" fill={dark ? '#ffffff' : '#141414'} />
        <path
          d="M38 22 V56 M21 39 H55 M26 27 L50 51 M50 27 L26 51"
          stroke={dark ? '#ffffff' : '#141414'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="34" cy="35" r="2.8" fill={dark ? '#c82000' : '#ffffff'} />
      </svg>
    </span>
  );
}

export function FilesIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#1f2937' : '#ffffff' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <path
          d="M12 22 C12 19 14.5 17 17.5 17 H32 L37 23 H58.5 C61.5 23 64 25.5 64 28.5 V54.5 C64 57.5 61.5 60 58.5 60 H17.5 C14.5 60 12 57.5 12 54.5 Z"
          fill="#eab308"
          stroke="#141414"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M12 31 H64" stroke="#b45309" strokeWidth="2" />
      </svg>
    </span>
  );
}

export function SystemIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#0b1c15' : '#111814' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <path
          d="M12 26 H64 M12 38 H64 M12 50 H64 M26 14 V62 M40 14 V62 M54 14 V62"
          stroke="#22c55e"
          strokeWidth="0.9"
          opacity="0.28"
        />
        <polyline
          points="10,46 22,46 28,28 36,54 44,22 51,42 58,36 66,36"
          fill="none"
          stroke="#4ade80"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function PlayerIcon({ dark }) {
  return (
    <span
      className="pos-icon-box"
      style={{ background: dark ? '#0c52ff' : '#141414' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 76 76" width="76" height="76">
        <circle cx="38" cy="36" r="20" fill="none" stroke="#ffffff" strokeWidth="2.6" opacity="0.9" />
        <polygon points="33,27 50,36 33,45" fill="#ffffff" />
        <rect x="20" y="59" width="6" height="6" rx="1" fill="#4ade80" />
        <rect x="30" y="56" width="6" height="9" rx="1" fill="#facc15" />
        <rect x="40" y="58" width="6" height="7" rx="1" fill="#f97316" />
        <rect x="50" y="55" width="6" height="10" rx="1" fill="#ffffff" />
      </svg>
    </span>
  );
}
