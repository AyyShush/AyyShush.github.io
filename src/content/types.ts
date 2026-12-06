/** Public content model shared by the Web and Desktop editions. Everything here is published. */

export type LinkKind = 'github' | 'itch' | 'youtube' | 'website';

export interface ExternalLink {
  label: string;
  href: string;
  kind?: LinkKind;
}

export interface Profile {
  name: string;
  role: string;
  headline: string;
  summary: string[];
  strengths: string[];
  links: ExternalLink[];
  /** null until Aayush approves a public CV. */
  cvHref: string | null;
  /** null until Aayush approves a professional contact route. */
  contactHref: string | null;
  availability: string;
}

export interface Experience {
  id: string;
  organisation: string;
  role: string;
  /** Only set once dates are confirmed for publication. */
  period?: string;
  points: string[];
}

export type ProjectStatus = 'active' | 'in-development' | 'archived';
export type ProjectCategory = 'systems' | 'bots' | 'web' | 'games';

export interface ProjectSection {
  heading: string;
  paragraphs: string[];
}

export interface Project {
  slug: string;
  title: string;
  pitch: string;
  category: ProjectCategory;
  status: ProjectStatus;
  role: string;
  stack: string[];
  featured: boolean;
  /** false shows an "unconfirmed" badge until Aayush signs off the wording. */
  confirmed: boolean;
  links: ExternalLink[];
  sections: ProjectSection[];
  icon?: string;
}

export interface Service {
  id: string;
  title: string;
  summary: string;
  evidence: string[]; // project slugs
}

export type ArticleType = 'case-study' | 'deep-dive' | 'devlog' | 'til';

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
