/**
 * The desktop's file system: one registry of folders and files, so Explorer, the Start menu and
 * deep links agree on what exists. Each file has a type that decides the app it opens in:
 * .txt in Notepad, .htm in Internet Explorer, .url and .exe as external shortcuts.
 */
import {
  articleHref,
  articles,
  categoryLabels,
  type Project,
  projectHref,
  projects,
} from '../content';
import type { ProjectCategory } from '../content/types';

export type FileType = 'folder' | 'txt' | 'htm' | 'url' | 'exe';

export interface FsItem {
  label: string;
  icon: string;
  type: FileType;
  /** A folder id, something the desktop can open (app id, route or document), or an external link. */
  folder?: string;
  open?: string;
  href?: string;
}

export interface Folder {
  id: string;
  name: string;
  path: string;
  /** The folder above it in the path, for the Up button. */
  parent?: string;
  items: FsItem[];
}

export const ICONS = {
  folder: '/icons/xp-folder.png',
  txt: '/icons/txt.png',
  htm: '/icons/ie.png',
  url: '/icons/ie.png',
  exe: '/icons/start-logo.png',
} as const;

const ROOT = 'C:\\Documents and Settings\\Users\\Frosty';
const DESKTOP = `${ROOT}\\Desktop`;
const DOCS = `${ROOT}\\My Documents`;

const folderItem = (label: string, folder: string): FsItem => ({
  label,
  icon: ICONS.folder,
  type: 'folder',
  folder,
});

const CATEGORIES: ProjectCategory[] = ['work', 'systems', 'bots', 'web', 'xr', 'games'];

/** Shortcuts named for what they open; Itch.io links keep the game's own icon. */
function linkItem(p: Project, l: { label: string; href: string }): FsItem {
  const itch = l.href.includes('itch.io');
  return {
    label: `${l.label}${itch ? '.exe' : '.url'}`,
    icon: itch ? (p.icon ?? '/icons/itch.png') : ICONS.url,
    type: itch ? 'exe' : 'url',
    href: l.href,
  };
}

function projectFolder(p: Project): Folder {
  return {
    id: `project:${p.slug}`,
    name: p.title,
    parent: `category:${p.category}`,
    path: `${DOCS}\\Projects\\${categoryLabels[p.category]}\\${p.title}`,
    items: [
      { label: 'Case study.htm', icon: ICONS.htm, type: 'htm', open: projectHref(p.slug) },
      ...(p.video
        ? [{ label: 'Video.url', icon: ICONS.url, type: 'url' as const, open: `video:${p.video}` }]
        : []),
      ...p.links.map((l) => linkItem(p, l)),
    ],
  };
}

const published = articles;

const ALL: Folder[] = [
  {
    id: 'desktop',
    name: 'Desktop',
    path: DESKTOP,
    items: [
      folderItem('BrowserGames', 'BrowserGames'),
      folderItem('My Documents', 'MyDocuments'),
      { label: 'AayushCV.txt', icon: ICONS.txt, type: 'txt', open: 'cv' },
    ],
  },
  {
    id: 'BrowserGames',
    parent: 'desktop',
    name: 'BrowserGames',
    path: `${DESKTOP}\\BrowserGames`,
    items: [
      {
        label: 'Instable.exe',
        icon: '/icons/instable.png',
        type: 'exe',
        href: 'https://ayyshush.itch.io/instable',
      },
      {
        label: 'Escape.exe',
        icon: '/icons/escape.png',
        type: 'exe',
        href: 'https://ayyshush.itch.io/escape',
      },
      { label: 'Itch.io', icon: '/icons/itch.png', type: 'url', href: 'https://ayyshush.itch.io/' },
      // Every other game lives once, under My Documents\Projects\Games.
      folderItem('More games', 'category:games'),
    ],
  },
  {
    id: 'MyDocuments',
    parent: 'desktop',
    name: 'My Documents',
    path: DOCS,
    items: [folderItem('Projects', 'Projects'), folderItem('DevBlog', 'DevBlog')],
  },
  {
    id: 'Projects',
    parent: 'MyDocuments',
    name: 'Projects',
    path: `${DOCS}\\Projects`,
    items: CATEGORIES.map((c) => folderItem(categoryLabels[c], `category:${c}`)),
  },
  ...CATEGORIES.map((c) => ({
    id: `category:${c}`,
    name: categoryLabels[c],
    parent: 'Projects',
    path: `${DOCS}\\Projects\\${categoryLabels[c]}`,
    items: projects
      .filter((p) => p.category === c)
      .map((p) => folderItem(p.title, `project:${p.slug}`)),
  })),
  ...projects.map(projectFolder),
  {
    id: 'DevBlog',
    parent: 'MyDocuments',
    name: 'DevBlog',
    path: `${DOCS}\\DevBlog`,
    items: [
      { label: 'DevBlog home.htm', icon: ICONS.htm, type: 'htm', open: '/blog/' },
      ...published.map((a) => ({
        label: `${a.title}.htm`,
        icon: ICONS.htm,
        type: 'htm' as const,
        open: articleHref(a.slug),
      })),
    ],
  },
];

export const FOLDERS: Record<string, Folder> = Object.fromEntries(ALL.map((f) => [f.id, f]));

/** The folder above a folder, for the Up button. */
export const parentOf = (id: string): string | null => FOLDERS[id]?.parent ?? null;
