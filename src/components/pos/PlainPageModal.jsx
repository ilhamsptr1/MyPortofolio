import { useEffect } from 'react';
import {
  ABOUT_PARAGRAPHS,
  CONTACTS,
  INVENTORY_ITEMS,
  PRIVACY_SECTIONS,
  PROFILE,
  PROJECTS,
} from '../../data/portfolioData';

export default function PlainPageModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="pos-plain-overlay" role="dialog" aria-modal="true" aria-label="Accessible plain text view">
      <div className="pos-plain-inner">
        <div className="pos-plain-top">
          <strong>{PROFILE.handle.toUpperCase()}</strong>
          <button type="button" className="pos-plain-close" onClick={onClose}>
            Return to POS terminal
          </button>
        </div>

        <h2>
          {PROFILE.name}: {PROFILE.role}
        </h2>
        {ABOUT_PARAGRAPHS.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}

        <h3>Projects ({PROJECTS.length})</h3>
        <ul>
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <a href={p.url} target="_blank" rel="noopener noreferrer">
                {p.title} ({p.year})
              </a>{' '}
              ({p.stack.join(', ')}): {p.description}
            </li>
          ))}
        </ul>

        <h3>Inventory &amp; Stack</h3>
        <ul>
          {INVENTORY_ITEMS.map((item) => (
            <li key={item.id}>
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                {item.title}
              </a>{' '}
              ({item.category}): {item.summary}
            </li>
          ))}
        </ul>

        <h3>Contact</h3>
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
            Resume:{' '}
            <a href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer">
              Download CV (PDF)
            </a>
          </li>
        </ul>

        <h3>Privacy</h3>
        {PRIVACY_SECTIONS.map((s) => (
          <p key={s.heading}>
            <strong>{s.heading}:</strong> {s.body}
          </p>
        ))}
      </div>
    </div>
  );
}
