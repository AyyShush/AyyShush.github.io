import { availability, contactChannels, cvHref } from './contact';
import type { Education, Experience, Profile, Service } from './types';

const GITHUB = 'https://github.com/AyyShush';

export const profile: Profile = {
  name: 'Aayush Shukla',
  role: 'Software engineer: C# and .NET, back end and cloud, Unity and multiplayer',
  headline: 'I build software, design systems and keep them running.',
  summary: [
    'I am a C# software engineer working across .NET back ends, cloud services and Unity apps. I have been coding since I was 12 and working professionally since 2022.',
    'At Gemba I was promoted from Junior to VR Engineer and helped grow live multiplayer training sessions from about 30 to over 150 users. Since June 2025 I have worked freelance for several clients, building back-end services, cross-platform apps, logins and payments.',
    'In my own time I build .NET web APIs, Python tools and the Linux servers they run on. I like owning a problem end to end: the original idea, the design, the build, deployment, and the debugging when it breaks.',
    'I use AI coding assistants as a pair programmer. Design decisions, review, testing, deployment and debugging stay with me.',
  ],
  strengths: [
    'C# and Unity multiplayer networking',
    'ASP.NET Core and .NET back ends',
    'AWS, Firebase and payment integrations',
    'Cross-platform delivery: Quest, PC VR, Android, iOS, WebGL, Windows',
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
  quote: { text: 'The one to rely on.', source: 'A former manager, in a LinkedIn recommendation' },
};

export const experience: Experience[] = [
  {
    id: 'freelance',
    organisation: 'Sleepy Oven Studios and independent clients',
    role: 'Freelance software developer',
    period: 'Jun 2025 to present',
    points: [
      'Unity and .NET work for several clients: new features, multiplayer systems, back-end services, integrations and bug fixes.',
      'Connect apps to back-end and cloud services, including Firebase, PayPal and REST APIs, using asynchronous C# (async/await).',
      'Take over unfamiliar codebases, fix broken builds and bugs that only happen on some platforms, and hand over clear notes.',
      'Cut Throat Dominoes: an online multiplayer dominoes game for Android, iOS, web (WebGL) and Windows from one codebase, built with Unity, C# and Photon.',
      'On Cut Throat Dominoes, added PayPal payments, Firebase logins and cloud player data, and Facebook login on the web version by linking Unity to the browser with JavaScript.',
      'Unity and Photon Fusion support and one-to-one tutoring for other developers.',
    ],
  },
  {
    id: 'gemba',
    organisation: 'Gemba',
    role: 'VR Engineer (joined as Junior, promoted April 2024)',
    period: 'Nov 2022 to Jun 2025',
    points: [
      'Helped grow live VR training sessions from about 30 to over 150 users at once, and tested them with more than 300.',
      'Helped move the app from Photon PUN to Photon Fusion with no change for users, and later worked on the move to Fusion 2.',
      'Made multiplayer more stable by changing how players share data (networked state instead of RPC messages).',
      'Worked on the back end behind the app: login, content delivery and session data. Integrated Dropbox for training content, then helped move login and runtime loading of videos, slides and 3D models to AWS Lambda.',
      'Built shared features for people in the same room: whiteboards, sticky notes with voice-to-text, objects to pick up, saving and loading scenes, multiplayer 360° tours and a spectator mode for filming.',
      'Added avatars, hand tracking and voice chat with Meta XR and Photon Voice, then moved avatars to custom rigs with full-body animation.',
      'Made Unity editor tools for one-click builds per platform, platform switching and instant session joining; profiled and fixed performance on Meta Quest 2 and 3.',
      'Worked with testers, artists and designers to ship on Quest, Android, Windows and PC VR, and mentored junior developers.',
    ],
  },
];

export const education: Education[] = [
  {
    id: 'ma',
    qualification: 'MA Independent Games and Playable Experience Design (Distinction)',
    institution: 'Goldsmiths, University of London',
    period: 'Sep 2021 to Oct 2022',
    points: [
      'Programming, game design, 3D modelling, VR and AR.',
      'Degree show project: Foul-Sea, a VR experience about ocean pollution.',
    ],
  },
  {
    id: 'bca',
    qualification: 'Bachelor of Computer Applications',
    institution: 'IIPS, Devi Ahilya Vishwavidyalaya, Indore, India',
    period: '2017 to 2020',
    points: [
      'Top grades in programming in C and C++, data structures and algorithms, Java, web programming, UNIX and computer graphics.',
      'Built a student and teacher web portal in PHP and MySQL.',
    ],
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
    evidence: ['observatory', 'gemba-multiplayer', 'merlin-war'],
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
