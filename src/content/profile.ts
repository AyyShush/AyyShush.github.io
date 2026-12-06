import { availability, contactChannels, cvHref } from './contact';
import type { Experience, Profile, Service } from './types';

const GITHUB = 'https://github.com/AyyShush';

export const profile: Profile = {
  name: 'Aayush Shukla',
  role: 'Software engineer and independent developer',
  headline: 'I build software, design systems and keep them running.',
  summary: [
    'I work across C# and Unity multiplayer, .NET back ends, AWS and the Linux infrastructure my own projects run on.',
    'I like owning a problem end to end: the original idea, the design, the build, deployment, and the debugging when it breaks.',
    'I use AI coding assistants as a pair programmer. Design decisions, review, testing, deployment and debugging stay with me.',
  ],
  strengths: [
    'C# and Unity multiplayer networking',
    'ASP.NET Core and .NET back ends',
    'AWS-backed login and content delivery',
    'Monitoring with Prometheus and typed APIs',
    'Linux, Docker and self-hosting',
    'Discord bots and AI integration',
  ],
  github: GITHUB,
  links: [
    { label: 'GitHub', href: GITHUB },
    { label: 'Itch.io', href: 'https://ayyshush.itch.io/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@frostymart' },
  ],
  cvHref,
  contactHref: contactChannels[0]?.href ?? null,
  availability,
};

export const experience: Experience[] = [
  {
    id: 'gemba',
    organisation: 'Gemba',
    role: 'Multiplayer engineering (C#, Unity)',
    points: [
      'Improved existing multiplayer networking by moving state synchronisation from RPCs to networked variables, which made connections noticeably more stable.',
      'Built AWS-backed login and dynamic retrieval of media such as video and 3D models for live VR applications.',
      'Picked up an unfamiliar multiplayer codebase quickly and supported junior developers working in it.',
    ],
  },
  {
    id: 'freelance',
    organisation: 'Freelance',
    role: 'Software developer',
    points: ['Delivered software against client requirements, from scoping through to handover.'],
  },
];

export const services: Service[] = [
  {
    id: 'design',
    title: 'Software and system design',
    summary: 'Turning a rough idea into a clear architecture, with the trade-offs written down.',
    evidence: ['observatory', 'nostalgia-os'],
  },
  {
    id: 'dotnet-unity',
    title: 'C#, .NET and Unity development',
    summary: 'Back-end APIs, tools and multiplayer game features.',
    evidence: ['observatory', 'merlin-war'],
  },
  {
    id: 'automation',
    title: 'Automation and AI integration',
    summary: 'Bots, scheduled jobs and AI features wired into the tools people already use.',
    evidence: ['society-bots'],
  },
  {
    id: 'self-hosting',
    title: 'Linux, Docker, self-hosting and monitoring',
    summary:
      'Containerised services with metrics and alerts, so problems show up before users notice.',
    evidence: ['homelab', 'observatory'],
  },
  {
    id: 'reliability',
    title: 'Debugging and reliability',
    summary:
      'Tracking down the quiet failures: missing metrics, flaky connections, half-started services.',
    evidence: ['society-bots', 'observatory'],
  },
];

export const engagementSteps = [
  'Understand the requirements',
  'Agree the scope',
  'Design',
  'Build',
  'Validate',
  'Hand over',
];
