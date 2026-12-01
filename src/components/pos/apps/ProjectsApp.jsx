import { useEffect, useMemo, useState } from 'react';
import { PROFILE, PROJECTS } from '../../../data/portfolioData';
import QrCodeSvg from '../QrCodeSvg';

function formatReceiptStamp(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yy} ${hh}:${min}`;
}

export default function ProjectsApp({
  sound,
  subView,
  onSetSubView,
  onOpenPreview,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [receiptNo, setReceiptNo] = useState('#7208');
  const [stamp, setStamp] = useState(() => formatReceiptStamp(new Date()));

  const selectedProjects = useMemo(
    () => selectedIds.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean),
    [selectedIds]
  );

  const yearsLabel = useMemo(() => {
    if (selectedProjects.length === 0) return '-';
    const yrs = Array.from(new Set(selectedProjects.map((p) => p.year))).sort();
    return yrs.length === 1 ? yrs[0] : `${yrs[0]}-${yrs[yrs.length - 1]}`;
  }, [selectedProjects]);

  const toggleProject = (id) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      sound.select(!exists);
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const clearSelection = () => {
    sound.back();
    setSelectedIds([]);
  };

  const openReceipt = () => {
    if (selectedProjects.length === 0) return;
    sound.print();
    const num = Math.floor(1000 + Math.random() * 8999);
    setReceiptNo(`#${num}`);
    setStamp(formatReceiptStamp(new Date()));
    onSetSubView('receipt');
  };

  useEffect(() => {
    if (subView === 'receipt' && selectedProjects.length === 0) {
      onSetSubView(null);
    }
  }, [subView, selectedProjects.length, onSetSubView]);

  if (subView === 'receipt') {
    return (
      <div className="pos-app pos-receipt-stage">
        <div className="pos-receipt-sheet" role="region" aria-label="Selected projects receipt">
          <div className="pos-rc-head">
            <div className="pos-rc-brand">{PROFILE.handle.toUpperCase()}</div>
            <div className="pos-rc-loc">INDONESIA · FRONTEND DEVELOPER</div>
          </div>

          <div className="pos-rc-meta">
            <div>
              <div>{stamp}</div>
              <div>
                {selectedProjects.length}{' '}
                {selectedProjects.length === 1 ? 'PROJECT' : 'PROJECTS'}
              </div>
            </div>
            <div className="pos-rc-meta-right">
              <div>RECEIPT NO. {receiptNo}</div>
              <div>{yearsLabel}</div>
            </div>
          </div>

          <div className="pos-rc-rule" aria-hidden="true" />

          <div className="pos-rc-items">
            {selectedProjects.map((project, index) => (
              <article key={project.id} className="pos-rc-item">
                <div className="pos-rc-item-row">
                  <span className="pos-rc-item-title">
                    {String(index + 1).padStart(2, '0')} {project.title.toUpperCase()}
                  </span>
                  <span className="pos-rc-item-year">{project.year}</span>
                </div>

                <div className="pos-rc-media">
                  <img
                    src={project.wide}
                    alt={`${project.title} live web application screenshot`}
                    width="840"
                    height="500"
                    loading="lazy"
                  />
                </div>

                <p className="pos-rc-desc">{project.description}</p>

                <div className="pos-rc-tags">
                  {project.stack.map((tag) => (
                    <span key={tag} className="pos-rc-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pos-rc-actions">
                  {project.embeddable !== false && (
                    <button
                      type="button"
                      className="pos-rc-btn pos-rc-btn-primary"
                      onClick={() => {
                        sound.open();
                        onOpenPreview(project);
                      }}
                    >
                      Live preview
                    </button>
                  )}
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`pos-rc-btn ${
                      project.embeddable === false ? 'pos-rc-btn-primary' : 'pos-rc-btn-secondary'
                    }`}
                    onClick={() => sound.tap()}
                  >
                    Visit site ↗
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="pos-rc-rule" aria-hidden="true" />

          <div className="pos-rc-footer">
            <div className="pos-rc-qr">
              <QrCodeSvg size={64} fg="#141414" bg="transparent" />
            </div>
            <div className="pos-rc-thanks">VISIT {PROFILE.handle.toUpperCase()}</div>
            <div className="pos-rc-copy">2026, ILHAM SAPUTRA, ALL RIGHTS RESERVED</div>

            <div className="pos-rc-footer-btns">
              <button
                type="button"
                className="pos-rc-btn pos-rc-btn-secondary"
                onClick={() => {
                  sound.back();
                  onSetSubView(null);
                }}
              >
                ← Back to projects
              </button>
              <button
                type="button"
                className="pos-rc-btn pos-rc-btn-secondary"
                onClick={() => {
                  sound.print();
                  window.print();
                }}
              >
                Print receipt
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pos-app pos-projects">
      {/* Left pane: 10 projects catalog grid */}
      <div className="pos-projects-left">
        <div className="pos-projects-bar">
          <span className="pos-projects-count">{PROJECTS.length} projects</span>
          <span className="pos-projects-hint">Tap to select · then View</span>
        </div>

        <div className="pos-projects-grid">
          {PROJECTS.map((project) => {
            const isSelected = selectedIds.includes(project.id);
            return (
              <button
                key={project.id}
                type="button"
                className={`pos-proj-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => toggleProject(project.id)}
                aria-pressed={isSelected}
              >
                <div className="pos-proj-thumb-wrap">
                  <img
                    src={project.thumb}
                    alt={project.title}
                    width="360"
                    height="360"
                    loading="lazy"
                    className="pos-proj-thumb"
                  />
                  {isSelected && (
                    <span className="pos-proj-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </div>
                <div className="pos-proj-meta">
                  <span className="pos-proj-name">{project.title}</span>
                  <span className="pos-proj-year">{project.year}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right pane: Selected receipt cart */}
      <aside className="pos-projects-right" aria-label="Selected projects">
        <div className="pos-selected-head">
          <h2>Selected</h2>
          {selectedProjects.length > 0 && (
            <button type="button" className="pos-clear-btn" onClick={clearSelection}>
              Clear
            </button>
          )}
        </div>

        <div className="pos-selected-list">
          {selectedProjects.length === 0 ? (
            <p className="pos-selected-empty">
              Nothing selected yet. Tap projects to add them.
            </p>
          ) : (
            selectedProjects.map((project) => (
              <div key={project.id} className="pos-selected-row">
                <span
                  className="pos-selected-bar"
                  style={{ background: project.accent }}
                  aria-hidden="true"
                />
                <span className="pos-selected-title">{project.title}</span>
                <button
                  type="button"
                  className="pos-selected-remove"
                  onClick={() => toggleProject(project.id)}
                  aria-label={`Remove ${project.title}`}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pos-selected-foot">
          <div className="pos-selected-years">
            <span>Years</span>
            <strong>{yearsLabel}</strong>
          </div>
          <button
            type="button"
            className={`pos-view-btn ${selectedProjects.length > 0 ? 'is-ready' : ''}`}
            disabled={selectedProjects.length === 0}
            onClick={openReceipt}
          >
            {selectedProjects.length === 0
              ? 'Select a project'
              : `View ${selectedProjects.length} ${
                  selectedProjects.length === 1 ? 'project' : 'projects'
                }`}
          </button>
        </div>
      </aside>
    </div>
  );
}
