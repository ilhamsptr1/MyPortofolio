import { PRIVACY_SECTIONS, PROFILE } from '../../../data/portfolioData';

export default function PrivacyApp() {
  return (
    <div className="pos-app pos-privacy">
      <div className="pos-privacy-inner">
        <h2 className="pos-privacy-heading">PRIVACY POLICY</h2>
        <p className="pos-privacy-updated">Last updated: 2026</p>

        <p className="pos-privacy-lead">
          This privacy notice for <strong>{PROFILE.handle}</strong> describes what stays on your
          device and how this personal portfolio handles preferences when you visit{' '}
          <strong>{PROFILE.name}</strong>&apos;s interactive POS website.
        </p>

        {PRIVACY_SECTIONS.map((sec) => (
          <section key={sec.heading} className="pos-privacy-section">
            <h3>{sec.heading}</h3>
            <p>{sec.body}</p>
          </section>
        ))}

        <p className="pos-privacy-foot">
          Questions? Email{' '}
          <a href={`mailto:${PROFILE.email}`} className="pos-privacy-link">
            {PROFILE.email}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
