import { archive, work } from './archive';
import { profile } from './profile';
import type { Project, ProjectCategory } from './types';

export const categoryLabels: Record<ProjectCategory, string> = {
  work: 'Professional work',
  systems: 'Systems and infrastructure',
  bots: 'Bots and automation',
  web: 'Web',
  xr: 'XR and simulations',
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
    role: 'Personal project: idea, design, build and operation. Built with an AI pair programmer; I review, run and verify every change.',
    stack: ['C#', 'ASP.NET Core', '.NET 10', 'Prometheus', 'EF Core', 'SQLite', 'Python'],
    featured: true,
    confirmed: true,
    links: [],
    icon: '/icons/computer.svg',
    highlights: [
      'Endpoints for host overview, hardware detail, bounded CPU/memory/disk history, an infrastructure inventory, bot telemetry and current alerts.',
      'Verified end to end against both of my compute nodes and all three bots, including a live firing disk-space alert.',
      'Found and fixed two vulnerable NuGet dependencies by pinning patched versions, with no audit suppressions.',
    ],
    architecture: [
      'Compute nodes: node exporter plus small textfile collectors',
      'Discord bots: Prometheus exporters, reached over a private tunnel',
      'Prometheus: scrapes every 30 seconds and evaluates alert rules',
      'Observatory API: fixed queries only, typed responses',
      'SQLite: application state (nodes), never raw metrics',
    ],
    sections: [
      {
        heading: 'Why I built it',
        paragraphs: [
          'I run Discord bots, game servers and a radio back end across two Linux machines at home. Prometheus already collected thousands of numbers, but I wanted one place that answered practical questions: is each machine healthy, what changed in the last day, are the bots actually ready, and is anything alerting.',
          'It is also how I learn. Each stage ends with a written checkpoint where I trace a request through the code and explain the design back before moving on.',
        ],
      },
      {
        heading: 'How it works',
        paragraphs: [
          'Observatory is an ASP.NET Core minimal API. A typed Prometheus client sits behind an interface and is registered with dependency injection, with a configurable request timeout. Services shape raw query results into small response records, and a global exception handler returns problem details instead of stack traces.',
          'Every query is fixed in code with an allowlist of metrics and labels. The API never accepts arbitrary PromQL, so it cannot be turned into a general query proxy.',
          'Inventory data that Prometheus cannot see natively, such as container state and deployment revisions, comes from small Python collectors on each machine. They write Prometheus text files atomically, so a scrape never reads a half-written file, and each collector reports its own success flag.',
        ],
      },
      {
        heading: 'Engineering decisions',
        paragraphs: [
          'Concurrency with limits. Independent queries run together with Task.WhenAll, so a hardware page that needs five vectors costs one round trip of latency. Bot telemetry uses a semaphore so a single request never has more than six queries in flight against Prometheus.',
          'Missing is not zero. Non-finite readings become null, failed scrapes suppress usage figures, and empty results are reported as "no data". History never interpolates across gaps, so an outage looks like an outage.',
          'Bounded history. Range queries are limited to 1 to 168 hours at about 721 points per series, which keeps responses small and predictable.',
          'The right store for each job. Prometheus holds time series and alert rules; SQLite with EF Core holds application state. Duplicating raw metrics into SQLite would add cost without adding answers.',
          'Least privilege. The API never gets Docker socket access. Collectors that need it run separately as reviewed local jobs, and a failed collector reports failure rather than pretending a container stopped.',
        ],
      },
      {
        heading: 'Challenges',
        paragraphs: [
          'Single values versus vectors. My first client could only read one sample, which silently dropped every CPU core but one. Moving to a vector client fixed it, and joining network receive and transmit series by device means an interface with only one direction still shows up.',
          'Health is more than "up". A bot process can be scraped successfully while not yet connected to Discord, so Observatory reads each bot\'s own readiness signal as well as scrape health.',
        ],
      },
      {
        heading: 'Current state and next steps',
        paragraphs: [
          'Running privately. Still to do: automated tests, scrape-age enforcement on every endpoint, incident history and deployment comparison. A small publisher that reduces Observatory readings to approved, cross-server aggregates for this website is written and tested on synthetic data, but not running yet, so the status gadget shows Unknown for now.',
        ],
      },
    ],
  },
  ...work,
  {
    slug: 'society-bots',
    title: 'Society Discord bots: Agent Smith, VERA and Family',
    pitch:
      'Three Discord bots I built for an online community: an AI character with memory and voice, a cyberpunk economy game, and a family tree bot.',
    category: 'bots',
    status: 'active',
    role: 'Personal project: idea, design, build, deployment and operation',
    stack: ['Python', 'discord.py', 'SQLite', 'Ollama', 'Docker', 'GitHub Actions', 'Prometheus'],
    featured: true,
    confirmed: true,
    links: [],
    icon: '/icons/messenger.svg',
    highlights: [
      'More than 1,100 automated test functions across 128 test files, run on every pull request.',
      'Pull requests are tested on GitHub-hosted runners; only merged code reaches the self-hosted deploy runner.',
      'Automatic rollback on strong failure signals, with a database backup before every deployment.',
    ],
    architecture: [
      'Discord gateway',
      'Agent Smith, VERA and Family Bot: separate containers',
      'Shared SQLite state and a shared AI lane lease',
      'Self-hosted language models with host failover',
      'Prometheus exporters, read by Observatory',
    ],
    sections: [
      {
        heading: 'The bots',
        paragraphs: [
          'Agent Smith is an AI character who takes part in conversations. He runs on self-hosted language models, keeps long-term memory with hybrid keyword and embedding retrieval, can call a small set of tools (weather, Wikipedia, a safe maths evaluator and others), and can join voice channels with speech recognition and synthesis.',
          'VERA runs Night City, a cyberpunk economy and RPG inside the server: factions, jobs, businesses, bosses, a casino and mini-games, with its own AI-driven narration.',
          'Family Bot is a standalone genealogy bot. Members marry, adopt and build family trees, which it renders as images.',
        ],
      },
      {
        heading: 'Engineering decisions',
        paragraphs: [
          'Shared hardware, fair use. Smith and VERA both use the same model hosts. A shared "AI lane" lease in SQLite tells VERA when Smith is busy, and the lease expires on its own so a crashed worker can never block the other bot.',
          'Failover for models. The AI client tries hosts in order, backs off from one that fails and returns to it once it is healthy.',
          'Private by default. Output passes through privacy and response guards, and the repository rules forbid exposing hidden odds, reward formulas, prompts or internal state in anything players see. Regression tests check for accidental disclosure.',
        ],
      },
      {
        heading: 'Deployment pipeline',
        paragraphs: [
          'Feature branches merge into a test branch, which is the live candidate. Pull requests run static checks and the full test suite on GitHub-hosted runners, so unreviewed code never executes on my own machine.',
          'After a merge, a self-hosted runner builds an immutable release directory from the exact commit, backs up the SQLite database, and starts the new containers. Each bot announces readiness only after its setup is complete and it is connected to Discord.',
          'Rollback triggers on strong technical failures: process exit, repeated restarts, readiness timeout, critical startup errors, or several serious runtime errors in the observation window. One stray error line is not enough. Rollback never restores an old database automatically.',
        ],
      },
      {
        heading: 'A debugging story',
        paragraphs: [
          'Telemetry once went quiet across all three bots at the same time. The cause was an instance metric named start, which shadowed a method of the same name. The metrics server had already started before the error, so every process looked alive while the optional collectors were silently skipped. The fix renamed the metric and added a startup regression test, and I confirmed the AI and community metrics were flowing again after deployment.',
        ],
      },
    ],
  },
  {
    slug: 'homelab',
    title: 'Homelab',
    pitch:
      'Two monitored Linux compute nodes running containerised bots, game servers and services, with alerting and a self-hosted deploy runner.',
    category: 'systems',
    status: 'active',
    role: 'Personal project: design, build and operation',
    stack: ['Linux', 'Docker', 'Prometheus', 'node exporter', 'GitHub Actions', 'SSH'],
    featured: false,
    confirmed: true,
    links: [],
    icon: '/icons/computer.svg',
    architecture: [
      'Compute node A: bots, radio back end, self-hosted CI runner',
      'Compute node B: game servers and supporting services',
      'Prometheus with alert rules, plus Observatory',
      'Private tunnels for metrics; nothing exposed publicly for monitoring',
    ],
    sections: [
      {
        heading: 'Overview',
        paragraphs: [
          'Everything I run lives in containers on two Linux machines. Node exporter and small textfile collectors feed Prometheus, which evaluates alert rules such as disk space warnings. Bot metrics travel over a persistent private SSH tunnel rather than being exposed to the network.',
          'Only the logical architecture is shared here. Hostnames, addresses, ports and paths stay private.',
        ],
      },
      {
        heading: 'Practices',
        paragraphs: [
          'Deployments come from exact commits into immutable release directories, with mutable state kept outside them. Databases are backed up before each deployment. Monitoring code is reviewed before it runs with local admin rights, and the public-facing website never talks to any of it.',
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
        href: `${profile.github}/ayyshush.github.io`,
      },
    ],
    icon: '/icons/file.svg',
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
          'Every Web page is prerendered to static HTML at build time and ships no JavaScript at all, so it loads instantly, works for search engines and recruiting tools, and runs under a strict content security policy.',
          'The Desktop edition is a separate React entry. Its windows are keyed by the same page paths as the Web edition, so every project and article opens as a window with its own deep link, and nothing is written twice.',
          'Window management is a small pure reducer with unit tests: focus order, minimise, maximise, and clamping so a window can never be dragged somewhere unreachable. On phones it becomes a single full-screen window.',
        ],
      },
      {
        heading: 'Keeping it lean',
        paragraphs: [
          'The only runtime dependency is React. Markdown for the DevBlog is rendered by a small safe subset written for this site, which never renders raw HTML. A size budget in CI fails the build if the desktop bundle or the stylesheets grow past their limits.',
        ],
      },
    ],
  },
  {
    slug: 'vicewave',
    title: 'ViceWave',
    pitch:
      'A web radio player inspired by in-game radio: stations play as if live, show the current song and keep going from the phone lock screen.',
    category: 'web',
    status: 'active',
    role: 'Personal project: idea, design, build and hosting',
    stack: ['TypeScript', 'JavaScript', 'Vite', 'Web Audio'],
    featured: false,
    confirmed: true,
    links: [],
    icon: '/icons/radio.svg',
    highlights: [
      'A shared live clock: tuning in starts mid-broadcast, not from the first track.',
      'Lock-screen controls and background playback on phones, with the station and song shown.',
      'Missing audio is handled without breaking the rest of the player.',
    ],
    architecture: [
      'Station and game pages, built with Vite',
      'Player: shared clock, timestamped tracklist, Web Audio static',
      'Media Session: lock-screen station and song controls',
      'Audio hosting: supplied by the listener, never bundled',
      'Health endpoint, checked by Observatory',
    ],
    sections: [
      {
        heading: 'Purpose',
        paragraphs: [
          'I wanted the feeling of flicking between radio stations in a game, in a browser: a station that is already playing when you arrive and the crackle between channels.',
        ],
      },
      {
        heading: 'What it does',
        paragraphs: [
          'Every station is scheduled from a shared clock, so everyone hears the same point in the broadcast, like a real radio. A timestamped tracklist names the current song. Switching stations plays static generated with the Web Audio API, and a radio wheel works with the keyboard or touch.',
          'Each game and station has its own page with a title, description and tracklist, plus a sitemap. Volume is remembered, and on phones the player keeps going in the background with station and song controls on the lock screen.',
        ],
      },
      {
        heading: 'Challenges',
        paragraphs: [
          'Rights. The player ships no audio. Listeners use recordings from games they own or their own hosting, and a station with missing audio fails quietly instead of breaking the page.',
        ],
      },
      {
        heading: 'Current state',
        paragraphs: [
          'Running privately on my homelab, where Observatory checks its health endpoint. Listener analytics are not collected, and there is no affiliation with any game publisher.',
        ],
      },
    ],
  },
  ...archive,
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
