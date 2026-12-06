import type { Project, ProjectCategory } from './types';

export const categoryLabels: Record<ProjectCategory, string> = {
  systems: 'Systems and infrastructure',
  bots: 'Bots and automation',
  web: 'Web',
  games: 'Games',
};

export const projects: Project[] = [
  {
    slug: 'observatory',
    title: 'Observatory',
    pitch:
      'A typed .NET monitoring API that turns raw Prometheus metrics from my servers and bots into answers I can act on.',
    category: 'systems',
    status: 'active',
    role: 'Personal project: idea, design, build and operation',
    stack: ['C#', 'ASP.NET Core', '.NET 10', 'Prometheus', 'EF Core', 'SQLite'],
    featured: true,
    confirmed: true,
    links: [],
    icon: '/icons/browser.png',
    sections: [
      {
        heading: 'Why I built it',
        paragraphs: [
          'I run several services across my own machines. Prometheus collected plenty of numbers, but I wanted one place that answered practical questions: is each host healthy, what changed recently, and are the bots actually doing their job.',
        ],
      },
      {
        heading: 'What it does',
        paragraphs: [
          'Observatory is an ASP.NET Core API with endpoints for host and hardware state, CPU history, an infrastructure inventory, current alerts and analytics for my Discord bots.',
          'Prometheus stays the store for time series. EF Core with SQLite holds application state only, so raw metrics are not duplicated into a second database.',
        ],
      },
      {
        heading: 'Engineering decisions',
        paragraphs: [
          'Upstream queries run concurrently with a bound on how many are in flight, so one slow source cannot starve the rest. Each source fails on its own: a missing value is reported as missing, not as zero.',
          'Inputs are validated at the edge, errors are handled without leaking upstream details, and telemetry is privacy-aware by design.',
        ],
      },
      {
        heading: 'Current state',
        paragraphs: [
          'Running privately on my own infrastructure. The source is private. A small public status feed for this website is planned but not built yet, so the status gadget on this site shows "unavailable" for now.',
        ],
      },
    ],
  },
  {
    slug: 'society-bots',
    title: 'Society Discord bots and Agent Smith',
    pitch:
      'An original ecosystem of Discord bots for a community server, including Agent Smith, an AI bot backed by a queue of generation workers.',
    category: 'bots',
    status: 'active',
    role: 'Personal project: idea, design, build and operation',
    stack: ['Python', 'Discord', 'Prometheus'],
    featured: true,
    confirmed: false,
    links: [],
    icon: '/icons/messenger.png',
    sections: [
      {
        heading: 'Overview',
        paragraphs: [
          'A set of bots that run a community Discord server. Agent Smith handles AI requests through generation queues served by workers. The bots export telemetry for AI requests, worker health and community aggregates, which Observatory reads.',
        ],
      },
      {
        heading: 'A debugging story',
        paragraphs: [
          'Telemetry once went quiet across three bots at the same time. The cause was an instance Gauge named start, which shadowed a method of the same name. The metrics HTTP server had already started before the error, so the process looked alive while optional collectors were silently skipped. The fix renamed the Gauge and added a startup regression test, and I checked the metrics after deployment.',
        ],
      },
    ],
  },
  {
    slug: 'homelab',
    title: 'Homelab',
    pitch:
      'Two monitored Linux compute nodes running containerised services, with alerting and repeatable deployments.',
    category: 'systems',
    status: 'active',
    role: 'Personal project: design, build and operation',
    stack: ['Linux', 'Docker', 'Prometheus', 'SSH'],
    featured: false,
    confirmed: true,
    links: [],
    icon: '/icons/folder.png',
    sections: [
      {
        heading: 'Overview',
        paragraphs: [
          'Two Linux compute nodes host my services in containers. Exporters feed Prometheus, alerts fire on things like disk pressure, and deployments go over SSH rather than opening services to the internet.',
          'Only the logical architecture is shared here. Hostnames, addresses and network layout stay private.',
        ],
      },
    ],
  },
  {
    slug: 'nostalgia-os',
    title: 'Nostalgia OS',
    pitch:
      'This website: a retro desktop portfolio, being rebuilt from jQuery and HTML into React and TypeScript.',
    category: 'web',
    status: 'in-development',
    role: 'Personal project: idea, design and build',
    stack: ['React', 'TypeScript', 'Vite', 'CSS'],
    featured: true,
    confirmed: true,
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/AyyShush/ayyshush.github.io',
        kind: 'github',
      },
    ],
    icon: '/icons/file.png',
    sections: [
      {
        heading: 'Why',
        paragraphs: [
          'The original Nostalgia OS was a Windows-style desktop with a typewriter boot screen, a Start menu and an MSN-style contact window. It was fun, but it hid the useful information behind the novelty.',
          'The rewrite keeps the look and splits it into two editions that share one content model: a fast Web edition for recruiters, and the Desktop edition for everyone who wants the old internet back.',
        ],
      },
      {
        heading: 'How',
        paragraphs: [
          'Pages are prerendered to static HTML at build time so they load without JavaScript and can be indexed. React then hydrates the interactive parts: the status gadget and the desktop window manager.',
        ],
      },
    ],
  },
  {
    slug: 'vicewave',
    title: 'ViceWave',
    pitch: 'A web radio project with a separate front end and deployed back end.',
    category: 'web',
    status: 'active',
    role: 'Personal project',
    stack: ['TypeScript'],
    featured: false,
    confirmed: false,
    links: [],
    sections: [],
  },
  {
    slug: 'instable',
    title: 'Instable',
    pitch: 'A game published on Itch.io.',
    category: 'games',
    status: 'archived',
    role: 'To be confirmed',
    stack: ['Unity'],
    featured: false,
    confirmed: false,
    links: [{ label: 'Play on Itch.io', href: 'https://ayyshush.itch.io/instable', kind: 'itch' }],
    icon: '/icons/instable.png',
    sections: [],
  },
  {
    slug: 'escape',
    title: 'Escape',
    pitch: 'A game published on Itch.io, with a gameplay video on YouTube.',
    category: 'games',
    status: 'archived',
    role: 'To be confirmed',
    stack: ['Unity'],
    featured: false,
    confirmed: false,
    links: [
      { label: 'Play on Itch.io', href: 'https://ayyshush.itch.io/escape', kind: 'itch' },
      {
        label: 'Gameplay video',
        href: 'https://www.youtube.com/watch?v=x-tyw9oJROM',
        kind: 'youtube',
      },
    ],
    icon: '/icons/escape.png',
    sections: [],
  },
  {
    slug: 'merlin-war',
    title: 'Merlin War',
    pitch: 'A card game made in Unity.',
    category: 'games',
    status: 'archived',
    role: 'To be confirmed',
    stack: ['Unity', 'C#'],
    featured: false,
    confirmed: false,
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/AyyShush/Merlin-War-Card-Game',
        kind: 'github',
      },
    ],
    sections: [],
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
