import { PROFILE } from '../../../data/portfolioData';

export default function PrivacyApp({ t }) {
  return (
    <div className="pos-app pos-privacy">
      <div className="pos-privacy-inner">
        <h2 className="pos-privacy-heading">{t.privacy.heading}</h2>
        <p className="pos-privacy-updated">{t.privacy.updated}</p>
        <p className="pos-privacy-lead">{t.privacy.lead}</p>

        {t.privacy.sections.map((sec) => (
          <section key={sec.heading} className="pos-privacy-section">
            <h3>{sec.heading}</h3>
            <p>{sec.body}</p>
          </section>
        ))}

        <p className="pos-privacy-foot">
          {t.privacy.questions}{' '}
          <a href={`mailto:${PROFILE.email}`} className="pos-privacy-link">
            {PROFILE.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
