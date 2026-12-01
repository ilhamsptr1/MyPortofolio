import { ABOUT_PARAGRAPHS, PROFILE, PROJECTS } from '../../../data/portfolioData';

export default function AboutApp({ onOpenApp, sound }) {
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

        {ABOUT_PARAGRAPHS.map((text, idx) => (
          <p key={idx} className="pos-about-p">
            {text}
          </p>
        ))}

        <p className="pos-about-p pos-about-links">
          Explore all {PROJECTS.length} live projects inside{' '}
          <button
            type="button"
            className="pos-inline-link"
            onClick={() => onOpenApp('projects')}
          >
            Projects
          </button>
          , download my latest resume via{' '}
          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pos-inline-link"
            onClick={() => sound.tap()}
          >
            CV (PDF)
          </a>
          , or reach out directly on{' '}
          <button
            type="button"
            className="pos-inline-link"
            onClick={() => onOpenApp('contact')}
          >
            Contact
          </button>
          .
        </p>
      </article>
    </div>
  );
}
