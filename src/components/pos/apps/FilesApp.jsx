import { useMemo, useState } from 'react';
import { PROFILE, PROJECTS } from '../../../data/portfolioData';
import { BUILTIN_SYNTH_TRACKS, CUSTOM_MUSIC_TRACKS } from '../../../data/musicTracks';

const FOLDERS = [
  { id: 'projects', label: 'Projects', path: 'C:\\ILHAM\\Projects' },
  { id: 'documents', label: 'Documents', path: 'C:\\ILHAM\\Documents' },
  { id: 'media', label: 'Media', path: 'C:\\ILHAM\\Media' },
  { id: 'system', label: 'System', path: 'C:\\ILHAM\\System' },
];

export default function FilesApp({ sound, onOpenApp, onOpenPreview, t }) {
  const [folderId, setFolderId] = useState('projects');

  const activeFolder = FOLDERS.find((f) => f.id === folderId) || FOLDERS[0];

  const items = useMemo(() => {
    if (folderId === 'projects') {
      return PROJECTS.map((p) => ({
        id: p.id,
        name: `${p.title}.app`,
        meta: `${p.year} · ${p.stack[0]}`,
        badge: 'APP',
        color: p.accent,
        onOpen: () => {
          sound.open();
          if (p.embeddable === false) {
            window.open(p.url, '_blank', 'noopener,noreferrer');
          } else {
            onOpenPreview(p);
          }
        },
      }));
    }
    if (folderId === 'documents') {
      return [
        {
          id: 'cv-pdf',
          name: 'Ilham_Saputra_CV.pdf',
          meta: 'PDF · 176 KB',
          badge: 'PDF',
          color: '#c82000',
          onOpen: () => {
            sound.open();
            window.open(PROFILE.cvUrl, '_blank', 'noopener,noreferrer');
          },
        },
        {
          id: 'readme-txt',
          name: 'README.txt',
          meta: 'Text Document',
          badge: 'TXT',
          color: '#d97706',
          onOpen: () => onOpenApp('notes'),
        },
        {
          id: 'privacy-txt',
          name: 'Privacy_Policy.txt',
          meta: 'System Notice',
          badge: 'DOC',
          color: '#141414',
          onOpen: () => onOpenApp('privacy'),
        },
        {
          id: 'about-bio',
          name: 'About_Ilham.bio',
          meta: 'Profile Summary',
          badge: 'BIO',
          color: '#0c52ff',
          onOpen: () => onOpenApp('about'),
        },
      ];
    }
    if (folderId === 'media') {
      const tracks = CUSTOM_MUSIC_TRACKS.length > 0 ? CUSTOM_MUSIC_TRACKS : BUILTIN_SYNTH_TRACKS;
      return [
        ...tracks.map((tr) => ({
          id: tr.id,
          name: `${tr.title}.audio`,
          meta: tr.artist,
          badge: 'MP3',
          color: '#0c52ff',
          onOpen: () => onOpenApp('player'),
        })),
        {
          id: 'studio-3d',
          name: 'Studio_3D_Space.scene',
          meta: 'WebGL 3D Gallery',
          badge: '3D',
          color: '#9c9640',
          onOpen: () => onOpenApp('3d'),
        },
      ];
    }
    return [
      { id: 'cmd', name: 'CMD.exe', meta: 'Terminal Shell', badge: 'EXE', color: '#141517', onOpen: () => onOpenApp('terminal') },
      { id: 'mspaint', name: 'MSPAINT.exe', meta: 'Canvas Sketchpad', badge: 'EXE', color: '#15803d', onOpen: () => onOpenApp('paint') },
      { id: 'calc', name: 'CALC.exe', meta: 'POS Calculator', badge: 'EXE', color: '#374151', onOpen: () => onOpenApp('calc') },
      { id: 'games', name: 'MINESWEEPER.exe', meta: 'Classic Games', badge: 'EXE', color: '#c82000', onOpen: () => onOpenApp('games') },
      { id: 'taskmgr', name: 'TASKMGR.exe', meta: 'System Monitor', badge: 'EXE', color: '#166534', onOpen: () => onOpenApp('system') },
      { id: 'settings', name: 'SETTINGS.cpl', meta: 'Control Panel', badge: 'CPL', color: '#52525b', onOpen: () => onOpenApp('settings') },
    ];
  }, [folderId, onOpenApp, onOpenPreview, sound]);

  return (
    <div className="pos-app pos-files">
      <div className="pos-files-pathbar">
        <span className="pos-files-path">{activeFolder.path}</span>
        <span className="pos-files-count">
          {items.length} {t.win.files.items}
        </span>
      </div>

      <div className="pos-files-body">
        <aside className="pos-files-sidebar" aria-label={t.win.files.folders}>
          {FOLDERS.map((folder) => (
            <button
              key={folder.id}
              type="button"
              className={`pos-files-nav ${folderId === folder.id ? 'is-active' : ''}`}
              onClick={() => {
                sound.tap();
                setFolderId(folder.id);
              }}
            >
              <span aria-hidden="true">▣</span>
              <span>{folder.label}</span>
            </button>
          ))}
        </aside>

        <div className="pos-files-grid">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pos-file-card"
              onClick={item.onOpen}
            >
              <span className="pos-file-badge" style={{ background: item.color }}>
                {item.badge}
              </span>
              <span className="pos-file-info">
                <strong className="pos-file-name">{item.name}</strong>
                <span className="pos-file-meta">{item.meta}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pos-files-status">
        <span>{t.win.files.openHint}</span>
        <span>NTFS · POS-OS</span>
      </div>
    </div>
  );
}
