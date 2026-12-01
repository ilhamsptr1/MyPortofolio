import { useMemo, useState } from 'react';
import { getInventoryCopy, INVENTORY_ITEMS } from '../../../data/portfolioData';

const CATEGORIES = ['All', 'Stack', 'Tools', 'Docs'];
const LIKES_KEY = 'ilham_pos_inventory_likes_v1';

function readInitialLikes() {
  try {
    const raw = localStorage.getItem(LIKES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function InventoryCoverArt({ item }) {
  switch (item.id) {
    case 'cv-ilham':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <rect x="92" y="10" width="136" height="120" rx="6" fill="#ffffff" opacity="0.95" />
          <rect x="108" y="24" width="24" height="28" rx="3" fill="#c82000" />
          <rect x="140" y="26" width="68" height="8" rx="2" fill="#141414" />
          <rect x="140" y="40" width="48" height="5" rx="2" fill="#7a7a75" />
          <rect x="108" y="64" width="104" height="5" rx="2" fill="#141414" opacity="0.7" />
          <rect x="108" y="76" width="90" height="4" rx="2" fill="#9a9a94" />
          <rect x="108" y="86" width="98" height="4" rx="2" fill="#9a9a94" />
          <rect x="108" y="102" width="38" height="12" rx="3" fill="#141414" />
          <rect x="152" y="102" width="44" height="12" rx="3" fill="#e5e4df" />
        </svg>
      );
    case 'react-19':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <g stroke="#61dafb" strokeWidth="2.4" fill="none" opacity="0.9">
            <ellipse cx="160" cy="70" rx="58" ry="22" />
            <ellipse cx="160" cy="70" rx="58" ry="22" transform="rotate(60 160 70)" />
            <ellipse cx="160" cy="70" rx="58" ry="22" transform="rotate(-60 160 70)" />
          </g>
          <circle cx="160" cy="70" r="9" fill="#61dafb" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <circle cx="160" cy="70" r="46" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.25" />
          <path d="M138 94 V46 L186 102 V46" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'threejs':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <polygon points="160,20 214,48 214,96 160,124 106,96 106,48" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.9" />
          <polyline points="106,48 160,76 214,48" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
          <line x1="160" y1="76" x2="160" y2="124" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
          <polygon points="160,40 190,56 160,72 130,56" fill="#93c5fd" opacity="0.35" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <rect x="64" y="34" width="42" height="72" rx="8" fill="#e0f2fe" />
          <rect x="114" y="34" width="42" height="72" rx="8" fill="#7dd3fc" />
          <rect x="164" y="34" width="42" height="72" rx="8" fill="#38bdf8" />
          <rect x="214" y="34" width="42" height="72" rx="8" fill="#0284c7" />
        </svg>
      );
    case 'cloudflare-workers':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <circle cx="160" cy="70" r="46" fill="none" stroke="#ffd8b5" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.7" />
          <path d="M90 88 Q160 22 230 88" fill="none" stroke="#ffffff" strokeWidth="3" />
          <path d="M110 96 Q160 44 210 96" fill="none" stroke="#ffd8b5" strokeWidth="2" opacity="0.85" />
          <circle cx="90" cy="88" r="5" fill="#ffffff" />
          <circle cx="160" cy="54" r="6" fill="#ffffff" />
          <circle cx="230" cy="88" r="5" fill="#ffffff" />
        </svg>
      );
    case 'vite':
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <polygon points="172,20 124,78 158,78 148,120 198,60 164,60" fill="#fde047" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 140" className="pos-inv-cover-svg" aria-hidden="true">
          <path d="M52 104 C112 104 128 32 184 32 C220 32 230 88 268 48" fill="none" stroke="#86efac" strokeWidth="4" strokeLinecap="round" />
          <circle cx="52" cy="104" r="6" fill="#ffffff" />
          <circle cx="184" cy="32" r="6" fill="#ffffff" />
          <circle cx="268" cy="48" r="6" fill="#ffffff" />
        </svg>
      );
  }
}

export default function InventoryApp({ sound, subView, onSetSubView, lang = 'en', t }) {
  const [category, setCategory] = useState('All');
  const [selectedId, setSelectedId] = useState(INVENTORY_ITEMS[0].id);
  const [likes, setLikes] = useState(readInitialLikes);
  const [copiedId, setCopiedId] = useState(null);

  const filtered = useMemo(() => {
    if (category === 'All') return INVENTORY_ITEMS;
    return INVENTORY_ITEMS.filter((item) => item.category === category);
  }, [category]);

  const activeItem =
    filtered.find((item) => item.id === selectedId) || filtered[0] || INVENTORY_ITEMS[0];
  const activeCopy = getInventoryCopy(activeItem, lang);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((item) => {
      const groupName = getInventoryCopy(item, lang).group;
      const list = map.get(groupName) || [];
      list.push(item);
      map.set(groupName, list);
    });
    return Array.from(map.entries());
  }, [filtered, lang]);

  const toggleLike = (id) => {
    sound.select(!likes[id]);
    setLikes((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        // Ignore private browsing storage failures
      }
      return next;
    });
  };

  const copyLink = async (item) => {
    sound.tap();
    const absoluteUrl = item.url.startsWith('http')
      ? item.url
      : `${window.location.origin}${item.url}`;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
  };

  const mobileDetailOpen = subView === 'detail';

  return (
    <div className={`pos-app pos-inventory ${mobileDetailOpen ? 'is-mobile-detail' : ''}`}>
      {/* Left category column */}
      <aside className="pos-inv-sidebar" aria-label="Inventory categories">
        <div className="pos-inv-heading">{t.inventory.heading}</div>
        <div className="pos-inv-cats">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`pos-inv-cat ${active ? 'is-active' : ''}`}
                onClick={() => {
                  sound.tap();
                  setCategory(cat);
                  const nextList =
                    cat === 'All'
                      ? INVENTORY_ITEMS
                      : INVENTORY_ITEMS.filter((i) => i.category === cat);
                  if (nextList[0]) setSelectedId(nextList[0].id);
                }}
              >
                <span className="pos-inv-cat-icon" aria-hidden="true">
                  {cat === 'All' ? (
                    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <rect x="2" y="2" width="14" height="14" rx="2" />
                      <path d="M2 7 H16 M7 7 V16" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M2 4.5 A1.5 1.5 0 0 1 3.5 3 H7 L8.6 5 H14.5 A1.5 1.5 0 0 1 16 6.5 V13.5 A1.5 1.5 0 0 1 14.5 15 H3.5 A1.5 1.5 0 0 1 2 13.5 Z" />
                    </svg>
                  )}
                </span>
                <span>{t.inventory.categories[cat] || cat}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Middle grouped items list */}
      <div className="pos-inv-list" role="listbox" aria-label="Inventory items">
        {grouped.map(([groupName, items]) => (
          <div key={groupName} className="pos-inv-group">
            <div className="pos-inv-group-title">{groupName}</div>
            {items.map((item) => {
              const isSelected = activeItem.id === item.id;
              const itemCopy = getInventoryCopy(item, lang);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`pos-inv-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => {
                    sound.tap();
                    setSelectedId(item.id);
                    if (window.innerWidth < 768) {
                      onSetSubView('detail');
                    }
                  }}
                >
                  <span
                    className="pos-inv-badge"
                    style={{ background: item.bg, color: item.fg }}
                    aria-hidden="true"
                  >
                    {item.badge}
                  </span>
                  <span className="pos-inv-row-title">{itemCopy.title}</span>
                  <span className="pos-inv-chevron" aria-hidden="true">›</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Right detail reader pane (full-screen 2nd view on mobile) */}
      <section className="pos-inv-detail" aria-label="Selected item details">
        <button
          type="button"
          className="pos-inv-mobile-back"
          onClick={() => {
            sound.back();
            onSetSubView(null);
          }}
        >
          {t.inventory.backList}
        </button>

        <div
          className="pos-inv-cover"
          style={{ background: activeItem.bg, color: activeItem.fg }}
        >
          <span className="pos-inv-cover-tag">
            {(t.inventory.categories[activeItem.category] || activeItem.category).toUpperCase()}
          </span>
          <InventoryCoverArt item={activeItem} />
          <span className="pos-inv-cover-sub">{activeCopy.source}</span>
        </div>

        <h2 className="pos-inv-title">{activeCopy.title}</h2>
        <div className="pos-inv-meta">
          <a
            href={activeItem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pos-inv-source-link"
          >
            {activeCopy.source}
          </a>
          <span> · {activeCopy.date}</span>
        </div>

        <div className="pos-inv-actions">
          <a
            href={activeItem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pos-inv-act-btn"
            onClick={() => sound.open()}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M11 3 H17 V9 M17 3 L9 11 M15 12 V16 A1 1 0 0 1 14 17 H4 A1 1 0 0 1 3 16 V6 A1 1 0 0 1 4 5 H8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{t.inventory.openLink}</span>
          </a>

          <button
            type="button"
            className={`pos-inv-act-btn ${likes[activeItem.id] ? 'is-liked' : ''}`}
            aria-pressed={Boolean(likes[activeItem.id])}
            onClick={() => toggleLike(activeItem.id)}
          >
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill={likes[activeItem.id] ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M10 17 C10 17 3 12.2 3 7.2 A3.7 3.7 0 0 1 10 5.3 A3.7 3.7 0 0 1 17 7.2 C17 12.2 10 17 10 17 Z" />
            </svg>
            <span>{likes[activeItem.id] ? t.inventory.liked : t.inventory.like}</span>
          </button>

          <button
            type="button"
            className="pos-inv-act-btn"
            onClick={() => copyLink(activeItem)}
          >
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="7" y="7" width="10" height="10" rx="2" />
              <path d="M4 13 H3.5 A1.5 1.5 0 0 1 2 11.5 V3.5 A1.5 1.5 0 0 1 3.5 2 H11.5 A1.5 1.5 0 0 1 13 3.5 V4" />
            </svg>
            <span>{copiedId === activeItem.id ? t.inventory.copied : t.inventory.copyUrl}</span>
          </button>
        </div>

        <p className="pos-inv-summary">{activeCopy.summary}</p>
      </section>
    </div>
  );
}
