import { useEffect, useMemo, useState } from 'react';
import { getProjectDescription, PROFILE, PROJECTS } from '../../../data/portfolioData';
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
  lang = 'en',
  t,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [yearFilter, setYearFilter] = useState('all');
  const [receiptNo, setReceiptNo] = useState('#7208');
  const [stamp, setStamp] = useState(() => formatReceiptStamp(new Date()));

  const visibleProjects = useMemo(() => {
    if (yearFilter === 'all') return PROJECTS;
    return PROJECTS.filter((p) => p.year === yearFilter);
  }, [yearFilter]);

  const selectedProjects = useMemo(
    () => selectedIds.map((id) => PROJECTS.find((p) => p.id === id)).filter(Boolean),
    [selectedIds]
  );

  const yearsLabel = useMemo(() => {
    if (selectedProjects.length === 0) return '-';
    const yrs = Array.from(new Set(selectedProjects.map((p) => p.year))).sort();
    return yrs.length === 1 ? yrs[0] : `${yrs[0]}-${yrs[yrs.length - 1]}`;
  }, [selectedProjects]);

  const count2026 = useMemo(() => PROJECTS.filter((p) => p.year === '2026').length, []);
  const count2025 = useMemo(() => PROJECTS.filter((p) => p.year === '2025').length, []);

  const toggleProject = (id) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      sound.select(!exists);
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const quickOpenReceipt = (id) => {
    sound.print();
    setSelectedIds((prev) => (prev.includes(id) ? prev : [id]));
    const num = Math.floor(1000 + Math.random() * 8999);
    setReceiptNo(`#${num}`);
    setStamp(formatReceiptStamp(new Date()));
    onSetSubView('receipt');
  };

  const selectAllVisible = () => {
    sound.select(true);
    const ids = visibleProjects.map((p) => p.id);
    setSelectedIds(ids);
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
        <div className="pos-receipt-slot" aria-hidden="true" />
        <div className="pos-receipt-sheet pos-receipt-unroll" role="region" aria-label="Selected projects receipt">
          <div className="pos-rc-head">
            <div className="pos-rc-brand">{PROFILE.handle.toUpperCase()}</div>
            <div className="pos-rc-loc">{t.projects.receiptLoc}</div>
          </div>

          <div className="pos-rc-meta">
            <div>
              <div>{stamp}</div>
              <div>{t.projects.countLabel(selectedProjects.length).toUpperCase()}</div>
            </div>
            <div className="pos-rc-meta-right">
              <div>
                {t.projects.receiptNo} {receiptNo}
              </div>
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

                <p className="pos-rc-desc">{getProjectDescription(project, lang)}</p>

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
                      {t.projects.livePreview}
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
                    {t.projects.visitSite}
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
            <div className="pos-rc-thanks">{t.projects.thanks}</div>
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
                {t.projects.backToProjects}
              </button>
              <button
                type="button"
                className="pos-rc-btn pos-rc-btn-secondary"
                onClick={() => {
                  sound.print();
                  window.print();
                }}
              >
                {t.projects.printReceipt}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pos-app pos-projects">
      {/* Left pane: filterable project catalog grid */}
      <div className="pos-projects-left">
        <div className="pos-projects-bar">
          <div className="pos-projects-filters" role="group" aria-label="Filter projects by year">
            <button
              type="button"
              className={`pos-filter-chip ${yearFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                setYearFilter('all');
              }}
            >
              {t.projects.all} ({PROJECTS.length})
            </button>
            <button
              type="button"
              className={`pos-filter-chip ${yearFilter === '2026' ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                setYearFilter('2026');
              }}
            >
              2026 ({count2026})
            </button>
            <button
              type="button"
              className={`pos-filter-chip ${yearFilter === '2025' ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                setYearFilter('2025');
              }}
            >
              2025 ({count2025})
            </button>
          </div>

          <div className="pos-projects-bar-right">
            <span className="pos-projects-hint">{t.projects.hint}</span>
            <button
              type="button"
              className="pos-select-all-btn"
              onClick={selectAllVisible}
            >
              {t.projects.selectAll}
            </button>
          </div>
        </div>

        <div className="pos-projects-grid">
          {visibleProjects.map((project) => {
            const isSelected = selectedIds.includes(project.id);
            return (
              <div
                key={project.id}
                className={`pos-proj-card-wrap ${isSelected ? 'is-selected' : ''}`}
              >
                <button
                  type="button"
                  className={`pos-proj-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => toggleProject(project.id)}
                  onDoubleClick={() => quickOpenReceipt(project.id)}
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
                <button
                  type="button"
                  className="pos-proj-quick"
                  onClick={() => quickOpenReceipt(project.id)}
                  aria-label={`${t.projects.quickOpen} ${project.title}`}
                  title={`${t.projects.quickOpen} ${project.title}`}
                >
                  ↗
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right pane (desktop) / collapsible compact bar (mobile) */}
      <aside
        className={`pos-projects-right ${selectedProjects.length === 0 ? 'is-empty-cart' : 'has-items'}`}
        aria-label={t.projects.selected}
      >
        <div className="pos-selected-head">
          <h2>{t.projects.selected}</h2>
          {selectedProjects.length > 0 && (
            <button type="button" className="pos-clear-btn" onClick={clearSelection}>
              {t.projects.clear}
            </button>
          )}
        </div>

        <div className="pos-selected-list">
          {selectedProjects.length === 0 ? (
            <p className="pos-selected-empty">{t.projects.empty}</p>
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
            <span>{t.projects.years}</span>
            <strong>{yearsLabel}</strong>
          </div>
          <button
            type="button"
            className={`pos-view-btn ${selectedProjects.length > 0 ? 'is-ready' : ''}`}
            disabled={selectedProjects.length === 0}
            onClick={openReceipt}
          >
            {selectedProjects.length === 0
              ? t.projects.selectPrompt
              : t.projects.viewBtn(selectedProjects.length)}
          </button>
        </div>

        {/* Ultra-compact 1-line hint shown ONLY on mobile when 0 projects selected */}
        {selectedProjects.length === 0 && (
          <div className="pos-mobile-empty-strip" aria-live="polite">
            <span>{t.projects.mobileEmptyHint}</span>
            <button type="button" className="pos-select-all-btn" onClick={selectAllVisible}>
              {t.projects.selectAll}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
