import { useMemo, useRef, useState } from 'react';
import { CONTACTS, PROFILE } from '../../../data/portfolioData';

function ContactBadgeIcon({ type }) {
  switch (type) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="#ffffff" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="#ffffff" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="#ffffff" aria-hidden="true">
          <path d="M16.6 5.8A4.2 4.2 0 0 1 15 2.5h-2.8v12.1a2.4 2.4 0 1 1-1.7-2.3V9.5a5.2 5.2 0 1 0 4.5 5.1V8.6a6.9 6.9 0 0 0 4 1.3V7.1a4.2 4.2 0 0 1-2.4-1.3Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      );
  }
}

function downloadVCard() {
  const vcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${PROFILE.name}`,
    `N:Saputra;Ilham;;;`,
    `TITLE:${PROFILE.role}`,
    `ORG:${PROFILE.campus}`,
    `EMAIL;TYPE=INTERNET:${PROFILE.email}`,
    `URL:${PROFILE.domain}`,
    `NOTE:GitHub ${PROFILE.github} | Instagram ${PROFILE.instagram} | TikTok ${PROFILE.tiktok}`,
    'END:VCARD',
  ].join('\r\n');

  const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Ilham_Saputra.vcf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ContactApp({ sound, subView, onSetSubView }) {
  const [query, setQuery] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const groupRefs = useRef({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CONTACTS;
    return CONTACTS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q)
    );
  }, [query]);

  const letters = useMemo(() => Array.from(new Set(filtered.map((c) => c.letter))), [filtered]);

  const copyEmail = async () => {
    sound.tap();
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  if (subView === 'card') {
    return (
      <div className="pos-app pos-contact-card-view">
        <button
          type="button"
          className="pos-contact-back"
          onClick={() => {
            sound.back();
            onSetSubView(null);
          }}
        >
          ‹ Contacts
        </button>

        <div className="pos-card-hero">
          <img
            src={PROFILE.portrait}
            alt="Ilham Saputra"
            width="104"
            height="104"
            className="pos-card-avatar"
          />
          <h2 className="pos-card-name">{PROFILE.name}</h2>
          <p className="pos-card-sub">
            {PROFILE.role} · {PROFILE.location}
          </p>
        </div>

        <div className="pos-card-quick-row">
          <a
            href={`mailto:${PROFILE.email}`}
            className="pos-card-pill"
            onClick={() => sound.tap()}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
            <span>Email</span>
          </a>

          <button type="button" className="pos-card-pill" onClick={copyEmail}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1" />
            </svg>
            <span>{copiedEmail ? 'Copied!' : 'Copy Email'}</span>
          </button>

          <button
            type="button"
            className="pos-card-pill"
            onClick={() => {
              sound.select(true);
              downloadVCard();
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Save vCard</span>
          </button>
        </div>

        <div className="pos-card-info-box">
          <div className="pos-card-info-row">
            <span className="pos-card-info-label">Email</span>
            <a href={`mailto:${PROFILE.email}`} className="pos-card-info-val">
              {PROFILE.email}
            </a>
          </div>
          <div className="pos-card-info-row">
            <span className="pos-card-info-label">Website</span>
            <a
              href={PROFILE.domain}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-card-info-val"
            >
              {PROFILE.handle}
            </a>
          </div>
          <div className="pos-card-info-row">
            <span className="pos-card-info-label">Resume</span>
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-card-info-val"
            >
              Download CV (PDF)
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pos-app pos-contact">
      <div className="pos-contact-main">
        {/* Search pill matching 15_desktop_contact.png */}
        <div className="pos-contact-search-wrap">
          <label className="pos-contact-search">
            <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="9" cy="9" r="6" />
              <path d="m14 14 4 4" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search contacts"
            />
          </label>
        </div>

        {/* My Card Row */}
        <button
          type="button"
          className="pos-contact-me"
          onClick={() => {
            sound.open();
            onSetSubView('card');
          }}
        >
          <img
            src={PROFILE.portrait}
            alt="Ilham Saputra"
            width="58"
            height="58"
            className="pos-contact-me-avatar"
          />
          <div className="pos-contact-me-text">
            <strong>{PROFILE.name}</strong>
            <span>
              My card · {PROFILE.role} · {PROFILE.location}
            </span>
          </div>
        </button>

        {/* Alphabetical Contacts Directory */}
        <div className="pos-contact-list">
          {filtered.length === 0 ? (
            <p className="pos-contact-empty">No matching contacts for "{query}".</p>
          ) : (
            letters.map((letter) => (
              <div
                key={letter}
                ref={(el) => {
                  groupRefs.current[letter] = el;
                }}
                className="pos-contact-group"
              >
                <div className="pos-contact-letter">{letter}</div>
                {filtered
                  .filter((c) => c.letter === letter)
                  .map((contact) => (
                    <a
                      key={contact.id}
                      href={contact.href}
                      target={contact.type === 'email' ? undefined : '_blank'}
                      rel={contact.type === 'email' ? undefined : 'noopener noreferrer'}
                      className="pos-contact-row"
                      onClick={() => sound.tap()}
                    >
                      <span
                        className="pos-contact-badge"
                        style={{ background: contact.bg }}
                      >
                        <ContactBadgeIcon type={contact.type} />
                      </span>
                      <span className="pos-contact-row-text">
                        <strong>{contact.name}</strong>
                        <span>{contact.handle}</span>
                      </span>
                    </a>
                  ))}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Alphabet Jump Index */}
      <div className="pos-contact-index" aria-label="Jump to letter">
        {letters.map((letter) => (
          <button
            key={letter}
            type="button"
            className="pos-index-btn"
            onClick={() => {
              sound.tap();
              groupRefs.current[letter]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
}
