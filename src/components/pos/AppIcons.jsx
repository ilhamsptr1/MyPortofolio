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
        width="76"
        height="76"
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
