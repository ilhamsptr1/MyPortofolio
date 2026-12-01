import { useEffect, useState } from 'react';
import { PROFILE, PROJECTS } from '../../../data/portfolioData';

const PROCESSES = [
  { id: 'projects', proc: 'projects_archive.exe', mem: '42 MB', status: 'Active' },
  { id: '3d', proc: 'studio_3d_webgl.exe', mem: '96 MB', status: 'Ready' },
  { id: 'terminal', proc: 'cmd_shell.exe', mem: '14 MB', status: 'Active' },
  { id: 'paint', proc: 'mspaint_canvas.exe', mem: '22 MB', status: 'Idle' },
  { id: 'player', proc: 'media_player.exe', mem: '31 MB', status: 'Ready' },
  { id: 'games', proc: 'win_games.exe', mem: '18 MB', status: 'Idle' },
  { id: 'inventory', proc: 'inventory_idx.exe', mem: '16 MB', status: 'Active' },
  { id: 'notes', proc: 'notepad.exe', mem: '9 MB', status: 'Idle' },
];

function Sparkline({ data, stroke }) {
  const max = 100;
  const w = 220;
  const h = 58;
  const points = data
    .map((val, i) => {
      const x = (i / Math.max(1, data.length - 1)) * w;
      const y = h - (Math.min(max, Math.max(4, val)) / max) * (h - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="pos-sys-spark" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" points={points} />
    </svg>
  );
}

export default function SystemApp({ sound, reducedMotion, onOpenApp, t }) {
  const [tab, setTab] = useState('perf');
  const [cpuSeries, setCpuSeries] = useState([22, 26, 24, 31, 28, 35, 29, 25, 27, 30, 26, 28]);
  const [memSeries, setMemSeries] = useState([44, 45, 45, 46, 46, 47, 46, 45, 46, 46, 47, 46]);
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      setCpuSeries((prev) => {
        const last = prev[prev.length - 1];
        const nextVal = Math.max(12, Math.min(78, Math.round(last + (Math.random() - 0.48) * 14)));
        return [...prev.slice(1), nextVal];
      });
      setMemSeries((prev) => {
        const last = prev[prev.length - 1];
        const nextVal = Math.max(36, Math.min(68, Math.round(last + (Math.random() - 0.5) * 4)));
        return [...prev.slice(1), nextVal];
      });
    }, 1000);
    return () => clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    let frames = 0;
    let last = performance.now();
    let rafId = 0;
    const loop = (now) => {
      frames += 1;
      if (now - last >= 1000) {
        setFps(Math.min(120, Math.round((frames * 1000) / (now - last))));
        frames = 0;
        last = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const currentCpu = cpuSeries[cpuSeries.length - 1];
  const currentMem = memSeries[memSeries.length - 1];

  return (
    <div className="pos-app pos-sys">
      <div className="pos-sys-tabs" role="tablist" aria-label="System Monitor views">
        {[
          { id: 'perf', label: t.win.system.perf },
          { id: 'procs', label: t.win.system.procs },
          { id: 'info', label: t.win.system.info },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`pos-win-tab ${tab === item.id ? 'is-active' : ''}`}
            onClick={() => {
              sound.tap();
              setTab(item.id);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'perf' && (
        <div className="pos-sys-grid">
          <section className="pos-sys-card">
            <div className="pos-sys-card-head">
              <span>{t.win.system.cpu}</span>
              <strong>{currentCpu}%</strong>
            </div>
            <Sparkline data={cpuSeries} stroke="#16a34a" />
          </section>

          <section className="pos-sys-card">
            <div className="pos-sys-card-head">
              <span>{t.win.system.mem}</span>
              <strong>{currentMem}%</strong>
            </div>
            <Sparkline data={memSeries} stroke="#0c52ff" />
          </section>

          <section className="pos-sys-card pos-sys-mini">
            <span>{t.win.system.fps}</span>
            <strong>{fps} FPS</strong>
            <small>60Hz / VSync</small>
          </section>

          <section className="pos-sys-card pos-sys-mini">
            <span>{t.win.system.net}</span>
            <strong>18 ms</strong>
            <small>Cloudflare Edge (ID)</small>
          </section>
        </div>
      )}

      {tab === 'procs' && (
        <div className="pos-sys-procs">
          {PROCESSES.map((p) => (
            <div key={p.id} className="pos-sys-proc-row">
              <div>
                <strong>{p.proc}</strong>
                <span>{p.mem} · {p.status}</span>
              </div>
              <button
                type="button"
                className="pos-win-btn"
                onClick={() => onOpenApp(p.id)}
              >
                {t.win.system.open}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'info' && (
        <div className="pos-sys-info">
          <div className="pos-sys-info-row"><span>Owner</span><strong>{PROFILE.name}</strong></div>
          <div className="pos-sys-info-row"><span>Field</span><strong>{PROFILE.role}</strong></div>
          <div className="pos-sys-info-row"><span>Campus</span><strong>{PROFILE.campus}</strong></div>
          <div className="pos-sys-info-row"><span>OS Build</span><strong>ILHAM POS-OS 2026 (16 Apps)</strong></div>
          <div className="pos-sys-info-row"><span>Shipped Web Apps</span><strong>{PROJECTS.length} Live Production Apps</strong></div>
          <div className="pos-sys-info-row"><span>Hosting</span><strong>Cloudflare Workers Edge</strong></div>
          <div className="pos-sys-info-row">
            <span>Viewport</span>
            <strong>{typeof window !== 'undefined' ? `${window.innerWidth} × ${window.innerHeight}px` : '-'}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
