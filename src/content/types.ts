/** Public content model shared by the Web and Desktop editions. Everything here is published. */

export interface ExternalLink {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  role: string;
  headline: string;
  summary: string[];
  strengths: string[];
  github: string;
  links: ExternalLink[];
  /** null until Aayush approves a public CV. */
  cvHref: string | null;
  /** null until Aayush approves a professional contact route. */
  contactHref: string | null;
  availability: string;
  /** A short, real recommendation quote, attributed by role only. */
  quote?: { text: string; source: string };
}

export interface Experience {
  id: string;
  organisation: string;
  role: string;
  /** Only set once dates are confirmed for publication. */
  period?: string;
  points: string[];
}

export interface Education {
  id: string;
  qualification: string;
  institution: string;
  period: string;
  points: string[];
}

export type ProjectStatus = 'active' | 'in-development' | 'archived';
export type ProjectCategory = 'work' | 'systems' | 'bots' | 'web' | 'xr' | 'games';

export interface ProjectSection {
  heading: string;
  paragraphs: string[];
  /** A DevBlog article that covers this section in depth (its slug). */
  article?: string;
}

export interface Project {
  slug: string;
  title: string;
  pitch: string;
  category: ProjectCategory;
  status: ProjectStatus;
  role: string;
  /** When it was made, only where a source confirms it. */
  period?: string;
  /** Where it was made, for example a degree course or a game jam. */
  context?: string;
  /** A video from the shared video list that shows the project. */
  video?: string;
  stack: string[];
  featured: boolean;
  /** false shows an "unconfirmed" badge until Aayush signs off the wording. */
  confirmed: boolean;
  links: ExternalLink[];
  /** Verified results, each traceable to the source repository or a recorded check. */
  highlights?: string[];
  /** Logical architecture, top to bottom. Generic names only: no hosts, ports or paths. */
  architecture?: string[];
  sections: ProjectSection[];
  icon?: string;
}

export interface Service {
  id: string;
  title: string;
  summary: string;
  evidence: string[]; // project slugs
}

/** Case studies live on project pages; the DevBlog holds articles, devlogs and short notes. */
export type ArticleType = 'deep-dive' | 'devlog' | 'til';

export interface ArticleMeta {
  title: string;
  slug: string;
  description: string;
  published?: string;
  updated?: string;
  tags: string[];
  projectIds: string[];
  type: ArticleType;
  draft: boolean;
}

export interface Article extends ArticleMeta {
  body: string;
}
