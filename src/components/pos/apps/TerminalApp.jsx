import { useEffect, useRef, useState } from 'react';
import { PROFILE, PROJECTS } from '../../../data/portfolioData';

const QUICK_COMMANDS = ['help', 'neofetch', 'whoami', 'projects', 'skills', 'contact', 'clear'];

const OPEN_APP_ALIASES = {
  home: 'home',
  projects: 'projects',
  '3d': '3d',
  inventory: 'inventory',
  resume: 'resume',
  cv: 'resume',
  about: 'about',
  contact: 'contact',
  privacy: 'privacy',
  settings: 'settings',
  paint: 'paint',
  mspaint: 'paint',
  notes: 'notes',
  notepad: 'notes',
  calc: 'calc',
  calculator: 'calc',
  games: 'games',
  minesweeper: 'games',
  snake: 'games',
  files: 'files',
  explorer: 'files',
  system: 'system',
  taskmgr: 'system',
  player: 'player',
  music: 'player',
};

const NEOFETCH_LINES = [
  '+-----+ ilham@pos-terminal',
  '| ILH | ------------------',
  '| AM. | OS: Ilham POS-OS 2026',
  '+-----+ Role: Informatics Eng.',
  '        Campus: Gunadarma Univ.',
  `        Projects: ${PROJECTS.length} Live Apps`,
  '        Apps: 16 Built-in Tools',
  '        Stack: React · Three · Edge',
];

export default function TerminalApp({ sound, onOpenApp, onOpenPreview, t }) {
  const [lines, setLines] = useState(() => [
    { kind: 'sys', text: t.win.terminal.welcome },
    { kind: 'muted', text: t.win.terminal.hint },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const outRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (outRef.current) {
      outRef.current.scrollTop = outRef.current.scrollHeight;
    }
  }, [lines]);

  const execute = (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    sound.tap();

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ').trim();

    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistIdx(-1);

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([{ kind: 'muted', text: t.win.terminal.hint }]);
      setInput('');
      return;
    }

    const out = [{ kind: 'cmd', text: `C:\\ILHAM> ${trimmed}` }];

    switch (cmd) {
      case 'help':
        out.push(
          { kind: 'out', text: 'Available commands:' },
          { kind: 'out', text: '  whoami          Profile & campus info' },
          { kind: 'out', text: '  neofetch        System badge & specs' },
          { kind: 'out', text: '  projects        List all 11 live web projects' },
          { kind: 'out', text: '  skills          Core engineering stack' },
          { kind: 'out', text: '  contact         Email & social links' },
          { kind: 'out', text: '  open <target>   Launch app (paint, games, player) or project (imovie)' },
          { kind: 'out', text: '  date            Current system date & time' },
          { kind: 'out', text: '  echo <text>     Print text to terminal' },
          { kind: 'out', text: '  clear / cls     Clear terminal output' }
        );
        break;
      case 'whoami':
        out.push(
          { kind: 'accent', text: `${PROFILE.name} (${PROFILE.handle})` },
          { kind: 'out', text: `${PROFILE.role} · ${PROFILE.campus} · ${PROFILE.location}` }
        );
        break;
      case 'neofetch':
        NEOFETCH_LINES.forEach((line) => out.push({ kind: 'accent', text: line }));
        break;
      case 'projects':
        PROJECTS.forEach((p, idx) => {
          out.push({
            kind: 'out',
            text: `${String(idx + 1).padStart(2, '0')}. ${p.title.padEnd(18, ' ')} [${p.year}] ${p.url.replace(/^https?:\/\//, '')}`,
          });
        });
        out.push({ kind: 'muted', text: 'Tip: type "open imovie" or "open projects".' });
        break;
      case 'skills':
        out.push(
          { kind: 'out', text: 'Core Stack : React 19, Next.js, TypeScript, JavaScript, Astro' },
          { kind: 'out', text: 'Styling/3D : Tailwind CSS, Three.js, React Three Fiber, GSAP' },
          { kind: 'out', text: 'Edge/Tools : Cloudflare Workers, Vite, Git, REST & NLP APIs' }
        );
        break;
      case 'contact':
        out.push(
          { kind: 'out', text: `Email     : ${PROFILE.email}` },
          { kind: 'out', text: `Instagram : ${PROFILE.instagramHandle}` },
          { kind: 'out', text: `TikTok    : ${PROFILE.tiktokHandle}` },
          { kind: 'out', text: `Website   : ${PROFILE.domain}` }
        );
        break;
      case 'date':
        out.push({ kind: 'out', text: new Date().toString() });
        break;
      case 'echo':
        out.push({ kind: 'out', text: arg || '' });
        break;
      case 'open': {
        const key = arg.toLowerCase();
        if (!key) {
          out.push({ kind: 'err', text: 'Usage: open <app-name|project-name>' });
          break;
        }
        if (OPEN_APP_ALIASES[key]) {
          out.push({ kind: 'accent', text: `Launching ${OPEN_APP_ALIASES[key]}...` });
          setLines((prev) => [...prev, ...out]);
          setInput('');
          setTimeout(() => onOpenApp(OPEN_APP_ALIASES[key]), 180);
          return;
        }
        const proj = PROJECTS.find(
          (p) => p.id.toLowerCase() === key || p.title.toLowerCase().includes(key)
        );
        if (proj) {
          out.push({ kind: 'accent', text: `Opening ${proj.title} (${proj.url})...` });
          setLines((prev) => [...prev, ...out]);
          setInput('');
          if (proj.embeddable === false) {
            window.open(proj.url, '_blank', 'noopener,noreferrer');
          } else {
            setTimeout(() => onOpenPreview(proj), 180);
          }
          return;
        }
        out.push({ kind: 'err', text: `Unknown target "${arg}". Try "projects" or "help".` });
        break;
      }
      default:
        out.push({
          kind: 'err',
          text: `'${cmdRaw}' is not recognized. Type "help" to see valid commands.`,
        });
    }

    setLines((prev) => [...prev, ...out]);
    setInput('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault();
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div
      className="pos-app pos-term"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="pos-term-output" ref={outRef} role="log" aria-live="polite">
        {lines.map((line, i) => (
          <pre key={i} className={`pos-term-line is-${line.kind}`}>
            {line.text}
          </pre>
        ))}
      </div>

      <div className="pos-term-quick" aria-label="Quick terminal commands">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            className="pos-term-chip"
            onClick={(e) => {
              e.stopPropagation();
              execute(cmd);
            }}
          >
            {cmd}
          </button>
        ))}
      </div>

      <form
        className="pos-term-form"
        onSubmit={(e) => {
          e.preventDefault();
          execute(input);
        }}
      >
        <span className="pos-term-prompt" aria-hidden="true">C:\ILHAM&gt;</span>
        <input
          ref={inputRef}
          type="text"
          className="pos-term-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t.win.terminal.placeholder}
          aria-label="Terminal command input"
          autoComplete="off"
          spellCheck="false"
        />
        <button type="submit" className="pos-term-run">
          {t.win.terminal.run}
        </button>
      </form>
    </div>
  );
}
