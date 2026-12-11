import { useState } from 'react';
import { FOLDERS, type FsItem, parentOf } from '../fs';
import { iconHandlers } from '../iconHandlers';
import { usePrefs } from '../prefs';

const TYPE_NAMES: Record<FsItem['type'], string> = {
  folder: 'File Folder',
  txt: 'Text Document',
  htm: 'HTML Document',
  url: 'Internet Shortcut',
  exe: 'Application (opens Itch.io)',
};

/**
 * The original File Explorer, browsing the shared desktop file system (fs.ts). Back, Forward and
 * Up move through folders visited in this window; selection resets on every folder change.
 * Search, Folders and the file tasks stay disabled, as decoration.
 */
export function FileExplorer({ start = 'BrowserGames' }: { start?: string }) {
  const { open } = usePrefs();
  const [hist, setHist] = useState<{ stack: string[]; i: number }>({ stack: [start], i: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  const folder = FOLDERS[hist.stack[hist.i]] ?? FOLDERS.desktop;
  const up = parentOf(folder.id);
  const go = (id: string) => {
    setSelected(null);
    setHist(({ stack, i }) => ({ stack: [...stack.slice(0, i + 1), id], i: i + 1 }));
  };
  const step = (d: number) => {
    setSelected(null);
    setHist((h) => ({ ...h, i: h.i + d }));
  };
  const activate = (it: FsItem) => {
    if (it.folder) go(it.folder);
    else if (it.open) open(it.open);
    else if (it.href) window.open(it.href, '_blank', 'noopener');
  };
  const sel = folder.items.find((i) => i.label === selected);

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
          onClick={() => step(-1)}
        >
          <span aria-hidden="true">⇦</span>
          <br />
          Back
        </button>
        <button
          type="button"
          className="explorer-btn"
          disabled={hist.i === hist.stack.length - 1}
          onClick={() => step(1)}
        >
          <span aria-hidden="true">⇨</span>
          <br />
          Forward
        </button>
        <button type="button" className="explorer-btn" disabled={!up} onClick={() => up && go(up)}>
          <span aria-hidden="true">⇧</span>
          <br />
          Up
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
        <label htmlFor={`explorer-address-${start}`}>Address:</label>
        <input
          id={`explorer-address-${start}`}
          className="explorer-address"
          type="text"
          value={folder.path}
          readOnly
        />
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
                  Desktop
                </button>
              </li>
              <li>
                <button type="button" className="sidebar-item" onClick={() => go('MyDocuments')}>
                  My Documents
                </button>
              </li>
              <li>
                <button type="button" className="sidebar-item" onClick={() => go('Projects')}>
                  Projects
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
          <div className="sidebar-section">
            <h4 className="sidebar-section-title">Details</h4>
            <div className="sidebar-details" aria-live="polite">
              <strong>{sel ? sel.label : folder.name}</strong>
              <br />
              {sel ? TYPE_NAMES[sel.type] : `${folder.items.length} objects`}
            </div>
          </div>
        </div>
        <div className="explorer-content">
          <ul className="folder-view" aria-label={folder.name}>
            {folder.items.map((it) => (
              <li key={it.label}>
                <button
                  type="button"
                  className={`icon${selected === it.label ? ' selected' : ''}`}
                  data-type={it.type}
                  title={TYPE_NAMES[it.type]}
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
            {!folder.items.length && <li className="folder-empty">This folder is empty.</li>}
          </ul>
        </div>
      </div>
      <div className="explorer-status">
        {folder.items.length} object{folder.items.length === 1 ? '' : 's'}
      </div>
    </div>
  );
}
