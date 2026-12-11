import { useMemo, useRef, useState } from 'react';
import { CONTACTS, PROFILE } from '../../../data/portfolioData';

function ContactBadgeIcon({ type }) {
  switch (type) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="#ffffff" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.84c.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" width="19" height="19" fill="#ffffff" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94ZM20.44 13.02c0-3.16-1.69-4.63-3.95-4.63-1.82 0-2.64 1-3.09 1.71V8.5h-3.38c.04.98 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.86-1.34 1.31 0 1.84 1 1.84 2.47v5.9h3.38v-6.48Z" />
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
    `NOTE:LinkedIn ${PROFILE.linkedin} | GitHub ${PROFILE.github} | Instagram ${PROFILE.instagram}`,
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

export default function ContactApp({ sound, subView, onSetSubView, t }) {
  const [query, setQuery] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderFrom, setSenderFrom] = useState('');
  const [topicIdx, setTopicIdx] = useState(0);
  const [message, setMessage] = useState('');
  const [msgError, setMsgError] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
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

  const buildPayload = () => {
    const topic = t.contact.topics[topicIdx] || t.contact.topics[0];
    const cleanName = senderName.trim() || 'Visitor';
    const fromLine = senderFrom.trim() ? `\nFrom: ${cleanName} (${senderFrom.trim()})` : `\nFrom: ${cleanName}`;
    const subject = `[${topic}] Message from ${cleanName} via ilhammsptr.web.id`;
    const body = `${message.trim()}\n${fromLine}`;
    return { subject, body };
  };

  const handleSend = (channel) => {
    if (!message.trim()) {
      sound.back();
      setMsgError(true);
      return;
    }
    setMsgError(false);
    const { subject, body } = buildPayload();

    if (channel === 'gmail') {
      sound.open();
      const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        PROFILE.email
      )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    if (channel === 'mailto') {
      sound.open();
      window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      return;
    }

    sound.select(true);
    const fullCopy = `To: ${PROFILE.email}\nSubject: ${subject}\n\n${body}`;
    navigator.clipboard?.writeText(fullCopy).catch(() => {});
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 1800);
  };

  if (subView === 'message') {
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
          {t.contact.backContacts}
        </button>

        <div className="pos-msg-box">
          <div className="pos-msg-head">
            <h2>{t.contact.msgHeading}</h2>
            <span>{PROFILE.email}</span>
          </div>

          <div className="pos-msg-topics" role="radiogroup" aria-label={t.contact.msgTopic}>
            {t.contact.topics.map((topic, idx) => (
              <button
                key={topic}
                type="button"
                role="radio"
                aria-checked={topicIdx === idx}
                className={`pos-win-btn ${topicIdx === idx ? 'is-active' : ''}`}
                onClick={() => {
                  sound.tap();
                  setTopicIdx(idx);
                }}
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="pos-msg-grid">
            <label className="pos-msg-field">
              <span>{t.contact.msgName}</span>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={t.contact.msgNamePh}
              />
            </label>

            <label className="pos-msg-field">
              <span>{t.contact.msgFrom}</span>
              <input
                type="text"
                value={senderFrom}
                onChange={(e) => setSenderFrom(e.target.value)}
                placeholder={t.contact.msgFromPh}
              />
            </label>
          </div>

          <label className="pos-msg-field">
            <span>{t.contact.msgBody}</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (msgError && e.target.value.trim()) setMsgError(false);
              }}
              placeholder={t.contact.msgBodyPh}
            />
          </label>

          {msgError && (
            <p className="pos-msg-err" role="alert">
              {t.contact.msgError}
            </p>
          )}

          <div className="pos-msg-actions">
            <button
              type="button"
              className="pos-win-btn is-primary"
              onClick={() => handleSend('gmail')}
            >
              {t.contact.sendGmail}
            </button>
            <button
              type="button"
              className="pos-win-btn"
              onClick={() => handleSend('mailto')}
            >
              {t.contact.sendMailApp}
            </button>
            <button
              type="button"
              className="pos-win-btn"
              onClick={() => handleSend('copy')}
            >
              {copiedMsg ? t.contact.msgCopied : t.contact.copyMsg}
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          {t.contact.backContacts}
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
          <button
            type="button"
            className="pos-card-pill"
            onClick={() => {
              sound.open();
              onSetSubView('message');
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
            <span>{t.contact.email}</span>
          </button>

          <button type="button" className="pos-card-pill" onClick={copyEmail}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1" />
            </svg>
            <span>{copiedEmail ? t.contact.copied : t.contact.copyEmail}</span>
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
            <span>{t.contact.saveVCard}</span>
          </button>
        </div>

        <div className="pos-card-info-box">
          <div className="pos-card-info-row">
            <span className="pos-card-info-label">{t.contact.email}</span>
            <a href={`mailto:${PROFILE.email}`} className="pos-card-info-val">
              {PROFILE.email}
            </a>
          </div>
          <div className="pos-card-info-row">
            <span className="pos-card-info-label">{t.contact.website}</span>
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
            <span className="pos-card-info-label">{t.contact.resume}</span>
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-card-info-val"
            >
              {t.contact.downloadCv}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pos-app pos-contact">
      <div className="pos-contact-main">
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
              placeholder={t.contact.search}
              aria-label={t.contact.search}
            />
          </label>
        </div>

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
            <span>{t.contact.myCardSub}</span>
          </div>
        </button>

        <button
          type="button"
          className="pos-contact-compose-cta"
          onClick={() => {
            sound.open();
            onSetSubView('message');
          }}
        >
          <span className="pos-contact-compose-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 2 11 13" strokeLinecap="round" />
              <path d="m22 2-7 20-4-9-9-4 20-7Z" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="pos-contact-compose-text">
            <strong>{t.contact.quickMsgTitle}</strong>
            <span>{t.contact.quickMsgSub}</span>
          </span>
          <span className="pos-contact-compose-arrow" aria-hidden="true">›</span>
        </button>

        <div className="pos-contact-list">
          {filtered.length === 0 ? (
            <p className="pos-contact-empty">{t.contact.noMatch(query)}</p>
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
