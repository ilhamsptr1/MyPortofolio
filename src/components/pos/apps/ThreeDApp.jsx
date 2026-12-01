export default function ThreeDApp({ onWalkIn, sound, t }) {
  return (
    <div className="pos-app pos-3d">
      <div className="pos-3d-hero">
        <img
          src="/pos/studio-3d-preview.webp"
          alt="Preview of Ilham Saputra interactive 3D studio"
          width="840"
          height="420"
          className="pos-3d-photo"
        />
      </div>

      <div className="pos-3d-copy">
        <h2 className="pos-3d-title">{t.threeD.title}</h2>
        <p className="pos-3d-sub">{t.threeD.sub}</p>
      </div>

      <button
        type="button"
        className="pos-3d-cta"
        onClick={() => {
          sound.open();
          onWalkIn();
        }}
      >
        <span>{t.threeD.cta}</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
