export default function ThreeDApp({ onWalkIn, sound }) {
  return (
    <div className="pos-app pos-3d">
      <div className="pos-3d-hero" aria-hidden="true">
        {/* Stylized 3D studio counter illustration matching 12_desktop_3d.png */}
        <svg viewBox="0 0 760 280" className="pos-3d-art" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="wall3d" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d4d17c" />
              <stop offset="100%" stopColor="#bab663" />
            </linearGradient>
            <linearGradient id="desk3d" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2c3329" />
              <stop offset="100%" stopColor="#1e241c" />
            </linearGradient>
          </defs>
          <rect width="760" height="280" fill="url(#wall3d)" />
          {/* Background gallery posters */}
          <rect x="44" y="18" width="96" height="128" rx="4" fill="#18181b" opacity="0.92" />
          <rect x="54" y="30" width="76" height="44" fill="#e50914" />
          <rect x="54" y="82" width="76" height="50" fill="#27272a" />

          <rect x="160" y="14" width="112" height="72" rx="4" fill="#111827" opacity="0.9" />
          <rect x="168" y="22" width="96" height="56" fill="#0ea5e9" opacity="0.85" />

          <rect x="292" y="24" width="70" height="96" rx="4" fill="#c82000" opacity="0.88" />
          <rect x="540" y="18" width="108" height="78" rx="4" fill="#1d4ed8" opacity="0.88" />
          <rect x="664" y="36" width="74" height="96" rx="4" fill="#15803d" opacity="0.9" />

          {/* Wall shelf */}
          <rect x="150" y="98" width="128" height="9" fill="#e5e5df" />
          <rect x="150" y="138" width="128" height="9" fill="#e5e5df" />

          {/* Studio counter desk */}
          <polygon points="82,190 706,190 744,280 56,280" fill="url(#desk3d)" />
          <rect x="82" y="184" width="624" height="10" fill="#414a3c" />

          {/* Laptop on left of desk */}
          <polygon points="154,184 224,184 244,126 172,126" fill="#1f2022" />
          <polygon points="164,178 218,178 234,132 180,132" fill="#3a3d42" />

          {/* 3D POS Terminal + Stand + Cash Drawer */}
          <rect x="358" y="176" width="150" height="44" rx="4" fill="#18191b" />
          <rect x="358" y="214" width="150" height="6" fill="#0d0e0f" />
          <polygon points="416,176 462,176 452,130 426,130" fill="#111214" />
          {/* Tilted POS Monitor */}
          <polygon points="372,42 508,26 502,146 376,136" fill="#161719" />
          <polygon points="382,52 496,38 491,134 385,126" fill="#fafaf7" />
          {/* Tiny launcher dots inside mini POS screen */}
          <rect x="410" y="64" width="54" height="10" rx="2" fill="#e4e4df" />
          <rect x="404" y="84" width="14" height="14" rx="3" fill="#0c52ff" />
          <rect x="424" y="84" width="14" height="14" rx="3" fill="#c7c270" />
          <rect x="444" y="84" width="14" height="14" rx="3" fill="#141414" />
          <rect x="464" y="84" width="14" height="14" rx="3" fill="#c82000" />
          <rect x="414" y="104" width="14" height="14" rx="3" fill="#38cfff" />
          <rect x="434" y="104" width="14" height="14" rx="3" fill="#ffe84d" />
          <rect x="454" y="104" width="14" height="14" rx="3" fill="#18b56b" />

          {/* Thermal Receipt Printer on right */}
          <rect x="520" y="172" width="76" height="58" rx="6" fill="#1a1b1d" />
          <rect x="536" y="154" width="44" height="22" rx="2" fill="#f4f3f0" />
          <line x1="542" y1="162" x2="574" y2="162" stroke="#141414" strokeWidth="1.8" />
          <line x1="542" y1="168" x2="566" y2="168" stroke="#141414" strokeWidth="1.4" />
        </svg>
      </div>

      <div className="pos-3d-copy">
        <h2 className="pos-3d-title">Ilham&apos;s Studio in 3D</h2>
        <p className="pos-3d-sub">
          Experience the portfolio as an interactive 3D space. Orbit, inspect projects, and explore.
        </p>
      </div>

      <button
        type="button"
        className="pos-3d-cta"
        onClick={() => {
          sound.open();
          onWalkIn();
        }}
      >
        <span>Walk in</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
