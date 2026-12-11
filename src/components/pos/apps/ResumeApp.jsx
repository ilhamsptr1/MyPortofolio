import { PROFILE, PROJECTS } from '../../../data/portfolioData';

const CORE_SKILLS = [
  'React 19',
  'Next.js',
  'TypeScript',
  'JavaScript (ES6+)',
  'Tailwind CSS',
  'Three.js / R3F',
  'GSAP Motion',
  'Vite',
  'Cloudflare Workers',
  'Astro',
  'Responsive UI/UX',
];

export default function ResumeApp({ t, sound, onOpenApp }) {
  return (
    <div className="pos-app pos-resume">
      <div className="pos-resume-inner">
        {/* Top profile banner */}
        <div className="pos-resume-head">
          <div className="pos-resume-id">
            <img
              src={PROFILE.portrait}
              alt="Ilham Saputra"
              width="68"
              height="68"
              className="pos-resume-avatar"
            />
            <div>
              <span className="pos-resume-badge">{t.resume.badge}</span>
              <h2 className="pos-resume-name">{PROFILE.name}</h2>
              <p className="pos-resume-role">{t.resume.role}</p>
            </div>
          </div>

          <div className="pos-resume-cta-row">
            <a
              href={PROFILE.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pos-rc-btn pos-rc-btn-primary"
              onClick={() => sound.open()}
            >
              {t.resume.downloadPdf} ↗
            </a>
            <button
              type="button"
              className="pos-rc-btn pos-rc-btn-secondary"
              onClick={() => onOpenApp('contact')}
            >
              {t.resume.openContact}
            </button>
          </div>
        </div>

        {/* Structured Resume Grid */}
        <div className="pos-resume-grid">
          <section className="pos-resume-card">
            <h3>{t.resume.expTitle}</h3>
            <strong>{t.resume.expOrg}</strong>
            <p>{t.resume.expDesc}</p>
          </section>

          <section className="pos-resume-card">
            <h3>{t.resume.eduTitle}</h3>
            <strong>{t.resume.eduSchool}</strong>
            <p>{t.resume.eduDesc}</p>
          </section>
        </div>

        <section className="pos-resume-card">
          <h3>{t.resume.langTitle}</h3>
          <p>{t.resume.langDesc}</p>
        </section>

        <section className="pos-resume-card">
          <h3>{t.resume.focusTitle}</h3>
          <div className="pos-resume-chips">
            {CORE_SKILLS.map((skill) => (
              <span key={skill} className="pos-resume-chip">
                {skill}
              </span>
            ))}
          </div>
        </section>

        <section className="pos-resume-card">
          <h3>{t.resume.shippedTitle} ({PROJECTS.length})</h3>
          <p>{t.resume.shippedBody}</p>
          <button
            type="button"
            className="pos-inline-link pos-resume-jump"
            onClick={() => onOpenApp('projects')}
          >
            {t.resume.viewProjects}
          </button>
        </section>
      </div>
    </div>
  );
}
