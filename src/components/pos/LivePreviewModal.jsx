import { useEffect, useState } from 'react';

export default function LivePreviewModal({ project, onClose, sound, t }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="pos-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Live preview of ${project.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          sound.back();
          onClose();
        }
      }}
    >
      <div className="pos-modal-window">
        <div className="pos-modal-bar">
          <div className="pos-modal-title">
            <strong>{project.title}</strong>
            <span>{project.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
          </div>
          <div className="pos-modal-controls">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-modal-link"
              onClick={() => sound.tap()}
            >
              {t.nav.openTab}
            </a>
            <button
              type="button"
              className="pos-modal-close"
              onClick={() => {
                sound.back();
                onClose();
              }}
              aria-label="Close live preview"
            >
              {t.nav.close}
            </button>
          </div>
        </div>

        <div className="pos-modal-frame-wrap">
          {!loaded && (
            <div className="pos-modal-loading" role="status">
              Loading {project.title}...
            </div>
          )}
          <iframe
            src={project.url}
            title={`${project.title} live preview`}
            className="pos-modal-iframe"
            allow="camera; microphone; fullscreen; autoplay; clipboard-write"
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
}
