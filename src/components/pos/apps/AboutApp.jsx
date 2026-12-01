import { PROFILE, PROJECTS } from '../../../data/portfolioData';

export default function AboutApp({ onOpenApp, t }) {
  return (
    <div className="pos-app pos-about">
      <article className="pos-about-body">
        <div className="pos-about-header">
          <img
            src={PROFILE.portrait}
            alt="Portrait of Ilham Saputra"
            width="64"
            height="64"
            className="pos-about-avatar"
          />
          <div>
            <h2 className="pos-about-name">{PROFILE.name}</h2>
            <p className="pos-about-role">
              {PROFILE.role} · {PROFILE.campus}
            </p>
          </div>
        </div>

        {t.about.paragraphs.map((text, idx) => (
          <p key={idx} className="pos-about-p">
            {text}
          </p>
        ))}

        <p className="pos-about-p pos-about-links">
          {t.about.ctaPrefix} {PROJECTS.length} {t.about.ctaMid1}{' '}
          <button
            type="button"
            className="pos-inline-link"
            onClick={() => onOpenApp('projects')}
          >
            {t.titles.projects}
          </button>
          {t.about.ctaMid2}{' '}
          <button
            type="button"
            className="pos-inline-link"
            onClick={() => onOpenApp('resume')}
          >
            {t.titles.resume}
          </button>
          {t.about.ctaMid3}{' '}
          <button
            type="button"
            className="pos-inline-link"
            onClick={() => onOpenApp('contact')}
          >
            {t.titles.contact}
          </button>
          .
        </p>
      </article>
    </div>
  );
}
