import { useState } from 'react';
import { projectHref, projects } from '../../content';
import { iconHandlers } from '../iconHandlers';
import { usePrefs } from '../prefs';

const ROOT = 'C:\\Documents and Settings\\Users\\Frosty\\Desktop';
type Folder = 'desktop' | 'BrowserGames' | 'Projects';

interface Item {
  label: string;
  icon: string;
  /** A folder to browse into, a window to open, or an external link. */
  folder?: Folder;
  window?: string;
  href?: string;
}

const games = projects.filter((p) => p.category === 'games');

const FOLDERS: Record<Folder, Item[]> = {
  desktop: [
    { label: 'BrowserGames', icon: '/icons/xp-folder.png', folder: 'BrowserGames' },
    { label: 'Projects', icon: '/icons/xp-folder.png', folder: 'Projects' },
    { label: 'AayushCV.txt', icon: '/icons/txt.png', window: 'cv' },
  ],
  BrowserGames: [
    {
      label: 'Instable.exe',
      icon: '/icons/instable.png',
      href: 'https://ayyshush.itch.io/instable',
    },
    { label: 'Escape.exe', icon: '/icons/escape.png', href: 'https://ayyshush.itch.io/escape' },
    { label: 'Itch.io', icon: '/icons/itch.png', href: 'https://ayyshush.itch.io/' },
    ...games.map((p) => ({ label: p.title, icon: '/icons/txt.png', window: projectHref(p.slug) })),
  ],
  Projects: projects.map((p) => ({
    label: p.title,
    icon: p.category === 'games' ? '/icons/itch.png' : '/icons/xp-folder.png',
    window: projectHref(p.slug),
  })),
};

const pathOf = (f: Folder) => (f === 'desktop' ? ROOT : `${ROOT}\\${f}`);

/**
 * "Browser Games": the original File Explorer, now browsable. Back and Forward move through
 * folders visited in this window. Search, Folders and the file tasks are shown disabled.
 */
export function FileExplorer({ start = 'BrowserGames' }: { start?: Folder }) {
  const { open } = usePrefs();
  const [hist, setHist] = useState<{ stack: Folder[]; i: number }>({ stack: [start], i: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  const folder = hist.stack[hist.i];
  const go = (f: Folder) =>
    setHist(({ stack, i }) => ({ stack: [...stack.slice(0, i + 1), f], i: i + 1 }));
  const activate = (it: Item) => {
    if (it.folder) go(it.folder);
    else if (it.window) open(it.window);
    else if (it.href) window.open(it.href, '_blank', 'noopener');
  };

  return (
    <div className="explorer">
      <div className="top-toolbar menu-strip" aria-hidden="true">
        <span>File</span>
        <span>Edit</span>
        <span>View</span>
        <span>Favorites</span>
        <span>Tools</span>
        <span>Help</span>
      </div>
      <div className="explorer-toolbar">
        <button
          type="button"
          className="explorer-btn"
          disabled={hist.i === 0}
          onClick={() => setHist((h) => ({ ...h, i: h.i - 1 }))}
        >
          <span aria-hidden="true">⇦</span>
          <br />
          Back
        </button>
        <button
          type="button"
          className="explorer-btn"
          disabled={hist.i === hist.stack.length - 1}
          onClick={() => setHist((h) => ({ ...h, i: h.i + 1 }))}
        >
          <span aria-hidden="true">⇨</span>
          <br />
          Forward
        </button>
        <button type="button" className="explorer-btn" disabled>
          <span aria-hidden="true">⌕</span>
          <br />
          Search
        </button>
        <button type="button" className="explorer-btn" disabled>
          <span aria-hidden="true">▤</span>
          <br />
          Folders
        </button>
      </div>
      <div className="explorer-address-bar">
        <label htmlFor="explorer-address">Address:</label>
        <input id="explorer-address" type="text" value={pathOf(folder)} readOnly />
        <button type="button" className="go-btn" disabled>
          Go
        </button>
      </div>
      <div className="file-explorer-container">
        <div className="explorer-sidebar">
          <div className="sidebar-section">
            <h4 className="sidebar-section-title">File and Folder Tasks</h4>
            <ul className="sidebar-section-list">
              <li className="sidebar-item disabled">Make a new folder</li>
              <li className="sidebar-item disabled">Publish this folder to the web</li>
              <li className="sidebar-item disabled">Share this folder</li>
            </ul>
          </div>
          <div className="sidebar-section">
            <h4 className="sidebar-section-title">Other Places</h4>
            <ul className="sidebar-section-list">
              <li>
                <button type="button" className="sidebar-item" onClick={() => go('desktop')}>
                  Documents and Settings
                </button>
              </li>
              <li>
                <button type="button" className="sidebar-item" onClick={() => go('Projects')}>
                  My Documents
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="sidebar-item"
                  onClick={() => open('/infrastructure/')}
                >
                  My Computer
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="explorer-content">
          <ul className="folder-view" aria-label={pathOf(folder)}>
            {FOLDERS[folder].map((it) => (
              <li key={it.label}>
                <button
                  type="button"
                  className={`icon${selected === it.label ? ' selected' : ''}`}
                  {...iconHandlers(
                    () => activate(it),
                    () => setSelected(it.label),
                  )}
                >
                  <img src={it.icon} alt="" width={48} height={48} />
                  <span className="icon-text">{it.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
