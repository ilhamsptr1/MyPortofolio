import { useMemo, useState } from 'react';
import { INVENTORY_ITEMS } from '../../../data/portfolioData';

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

export default function InventoryApp({ sound }) {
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

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((item) => {
      const list = map.get(item.group) || [];
      list.push(item);
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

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
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    } catch {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
    }
  };

  return (
    <div className="pos-app pos-inventory">
      {/* Left category column */}
      <aside className="pos-inv-sidebar" aria-label="Inventory categories">
        <div className="pos-inv-heading">Inventory</div>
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
                <span>{cat}</span>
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
                  }}
                >
                  <span
                    className="pos-inv-badge"
                    style={{ background: item.bg, color: item.fg }}
                    aria-hidden="true"
                  >
                    {item.badge}
                  </span>
                  <span className="pos-inv-row-title">{item.title}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Right detail reader pane */}
      <section className="pos-inv-detail" aria-label="Selected item details">
        <div
          className="pos-inv-cover"
          style={{ background: activeItem.bg, color: activeItem.fg }}
        >
          <span className="pos-inv-cover-tag">{activeItem.category.toUpperCase()}</span>
          <span className="pos-inv-cover-code">{activeItem.badge}</span>
          <span className="pos-inv-cover-sub">{activeItem.source}</span>
        </div>

        <h2 className="pos-inv-title">{activeItem.title}</h2>
        <div className="pos-inv-meta">
          <a
            href={activeItem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pos-inv-source-link"
          >
            {activeItem.source}
          </a>
          <span> · {activeItem.date}</span>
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
            <span>Open link</span>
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
            <span>{likes[activeItem.id] ? 'Liked' : 'Like'}</span>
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
            <span>{copiedId === activeItem.id ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>

        <p className="pos-inv-summary">{activeItem.summary}</p>
      </section>
    </div>
  );
}
