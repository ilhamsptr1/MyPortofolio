import { useEffect, useState } from 'react';
import { PROFILE, PROJECTS } from '../../../data/portfolioData';

const STORAGE_KEY = 'ilham_pos_notepad_v1';

const PRESET_FILES = {
  'README.txt': [
    `==========================================`,
    `  ${PROFILE.handle.toUpperCase()}`,
    `  ${PROFILE.name} · ${PROFILE.role}`,
    `  ${PROFILE.campus} · ${PROFILE.location}`,
    `==========================================`,
    '',
    'Welcome to the built-in Notepad.',
    'Everything on this portfolio runs like a tactile desktop & handheld OS:',
    '- Pick projects & print a thermal receipt in Projects',
    '- Walk inside the 3D WebGL gallery in 3D',
    '- Run commands in Terminal, sketch in Paint, or play Minesweeper & Snake',
    "- Listen to Ilham's curated 3-track playlist in Media Player",
    '',
    `Contact: ${PROFILE.email}`,
  ].join('\n'),
  'PROJECTS_LOG.txt': [
    `SHIPPED PRODUCTION APPS (${PROJECTS.length})`,
    '------------------------------------------',
    ...PROJECTS.map(
      (p, i) => `${String(i + 1).padStart(2, '0')}. ${p.title} (${p.year}) | ${p.stack.join(', ')}\n    ${p.url}`
    ),
  ].join('\n'),
};

const DEFAULT_SCRATCH =
  'Write your own notes here.\nChanges are saved automatically in your browser localStorage.';

function readSavedNote() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved !== null ? saved : DEFAULT_SCRATCH;
  } catch {
    return DEFAULT_SCRATCH;
  }
}

export default function NotesApp({ sound, t }) {
  const [activeFile, setActiveFile] = useState('MY_NOTES.txt');
  const [userNote, setUserNote] = useState(readSavedNote);
  const [copied, setCopied] = useState(false);

  const isEditable = activeFile === 'MY_NOTES.txt';
  const text = isEditable ? userNote : PRESET_FILES[activeFile];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, userNote);
    } catch {
      // Ignore private browsing storage error
    }
  }, [userNote]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleCopy = async () => {
    sound.tap();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    sound.print();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleReset = () => {
    sound.back();
    setUserNote('');
  };

  return (
    <div className="pos-app pos-notes">
      <div className="pos-notes-bar">
        <div className="pos-notes-tabs" role="tablist" aria-label="Notepad files">
          {['MY_NOTES.txt', 'README.txt', 'PROJECTS_LOG.txt'].map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={activeFile === name}
              className={`pos-win-tab ${activeFile === name ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                setActiveFile(name);
              }}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="pos-notes-actions">
          {isEditable && (
            <button type="button" className="pos-win-btn" onClick={handleReset}>
              {t.win.notes.reset}
            </button>
          )}
          <button type="button" className="pos-win-btn" onClick={handleCopy}>
            {copied ? t.win.notes.copied : t.win.notes.copy}
          </button>
          <button type="button" className="pos-win-btn is-primary" onClick={handleDownload}>
            {t.win.notes.download}
          </button>
        </div>
      </div>

      <textarea
        className="pos-notes-editor"
        value={text}
        readOnly={!isEditable}
        onChange={(e) => setUserNote(e.target.value)}
        aria-label={activeFile}
        spellCheck="false"
      />

      <div className="pos-notes-status">
        <span>{activeFile}</span>
        <span>
          {wordCount} {t.win.notes.words} · {text.length} {t.win.notes.chars}
          {isEditable ? ` · ${t.win.notes.savedLocal}` : ' · Read-only'}
        </span>
      </div>
    </div>
  );
}
