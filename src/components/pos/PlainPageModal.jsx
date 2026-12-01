import { useEffect } from 'react';
import {
  ABOUT_PARAGRAPHS,
  CONTACTS,
  getInventoryCopy,
  getProjectDescription,
  INVENTORY_ITEMS,
  PRIVACY_SECTIONS,
  PROFILE,
  PROJECTS,
} from '../../data/portfolioData';

export default function PlainPageModal({ open, onClose, lang = 'en', t }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const aboutParagraphs = t?.about?.paragraphs || ABOUT_PARAGRAPHS;
  const privacySections = t?.privacy?.sections || PRIVACY_SECTIONS;

  return (
    <div className="pos-plain-overlay" role="dialog" aria-modal="true" aria-label="Accessible plain text view">
      <div className="pos-plain-inner">
        <div className="pos-plain-top">
          <strong>{PROFILE.handle.toUpperCase()}</strong>
          <button type="button" className="pos-plain-close" onClick={onClose}>
            {lang === 'id' ? 'Kembali ke terminal POS' : 'Return to POS terminal'}
          </button>
        </div>

        <h2>
          {PROFILE.name}: {PROFILE.role}
        </h2>
        {aboutParagraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}

        <h3>{t?.titles?.projects || 'Projects'} ({PROJECTS.length})</h3>
        <ul>
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <a href={p.url} target="_blank" rel="noopener noreferrer">
                {p.title} ({p.year})
              </a>{' '}
              ({p.stack.join(', ')}): {getProjectDescription(p, lang)}
            </li>
          ))}
        </ul>

        <h3>{t?.titles?.inventory || 'Inventory'} &amp; Stack</h3>
        <ul>
          {INVENTORY_ITEMS.map((item) => {
            const copy = getInventoryCopy(item, lang);
            return (
              <li key={item.id}>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  {copy.title}
                </a>{' '}
                ({t?.inventory?.categories?.[item.category] || item.category}): {copy.summary}
              </li>
            );
          })}
        </ul>

        <h3>{t?.titles?.contact || 'Contact'}</h3>
        <ul>
          {CONTACTS.map((c) => (
            <li key={c.id}>
              {c.name}:{' '}
              <a
                href={c.href}
                target={c.type === 'email' ? undefined : '_blank'}
                rel={c.type === 'email' ? undefined : 'noopener noreferrer'}
              >
                {c.handle}
              </a>
            </li>
          ))}
          <li>
            {t?.titles?.resume || 'Resume'}:{' '}
            <a href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer">
              {t?.resume?.downloadPdf || 'Download CV (PDF)'}
            </a>
          </li>
        </ul>

        <h3>{t?.titles?.privacy || 'Privacy'}</h3>
        {privacySections.map((s) => (
          <p key={s.heading}>
            <strong>{s.heading}:</strong> {s.body}
          </p>
        ))}
      </div>
    </div>
  );
}
