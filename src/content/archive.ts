import type { Project } from './types';

const ITCH = 'https://ayyshush.itch.io';

/**
 * Professional work, described at the level of Aayush's published CV only: no employer code,
 * internal names, client contracts or numbers beyond what the CV states.
 */
export const work: Project[] = [
  {
    slug: 'gemba-multiplayer',
    title: 'Scaling multiplayer VR training',
    pitch:
      'At Gemba I helped grow live multiplayer VR training sessions from about 30 to over 150 people at once, tested with more than 300.',
    category: 'work',
    status: 'archived',
    role: 'Junior VR Engineer, then VR Engineer (promoted April 2024), in a team with other engineers, testers, artists and designers. This page covers my own contributions.',
    period: 'Nov 2022 to Jun 2025',
    context: 'Gemba (professional)',
    stack: [
      'C#',
      'Unity',
      'Photon Fusion',
      'Photon PUN',
      'Photon Voice',
      'Meta XR',
      'AWS Lambda',
      'Dropbox API',
      'Shader Graph',
      'Unity Profiler',
    ],
    featured: true,
    confirmed: true,
    links: [],
    icon: '/icons/computer.svg',
    highlights: [
      'Live sessions grew from about 30 to over 150 concurrent users, and were tested with more than 300.',
      'Moved from Photon PUN to Photon Fusion with no change in behaviour for users.',
      'Shipped on Meta Quest 2 and 3, Android, Windows and PC VR.',
    ],
    architecture: [
      'VR clients: Unity and C# on Quest, Android, Windows and PC VR',
      'Photon Fusion: networked state shared by everyone in a session',
      'Photon Voice: voice chat',
      'AWS Lambda: login and runtime content (earlier: Dropbox)',
    ],
    sections: [
      {
        heading: 'Purpose',
        paragraphs: [
          'Gemba makes VR training for businesses. People join live training sessions in a shared virtual room, so everyone in the room has to see the same thing at the same time, on standalone headsets with tight performance limits.',
        ],
      },
      {
        heading: 'What I worked on',
        paragraphs: [
          'Networking. I helped move the app from Photon PUN to Photon Fusion while keeping everything working the same for users, and later worked on the move to Fusion 2. I made multiplayer more stable by changing how players share data: values everyone needs to agree on became networked state instead of one-off RPC messages.',
          'Shared features. Whiteboards, sticky notes with voice-to-text, objects people can pick up and pass around, saving and loading scenes, multiplayer 360° virtual tours, and a spectator mode for filming sessions. I also designed training mini-games with puzzles and team challenges.',
          'People in the room. Avatars, hand tracking and voice chat with Meta XR and Photon Voice, later moved to custom rigs with full-body animation and customisation.',
          'Back end and content. Login, content delivery and session data behind the app. Training content first loaded through a Dropbox integration, then I helped move login and the loading of videos, slides and 3D models to AWS Lambda. Downloads, logins and network calls use asynchronous C# so the headset stays smooth, and C# code reads the CSV files that describe content.',
          'Graphics and tools. Shader Graph effects including stereoscopic 3D video and a liquid effect, Unity editor tools for one-click builds per platform, platform switching and instant session joining, and Unity Profiler work on Quest 2 and 3.',
        ],
      },
      {
        heading: 'Challenges',
        paragraphs: [
          'Changing the engine under a live product. The move from PUN to Fusion had to keep every existing interaction working the same for users.',
          'Choosing the right message. RPCs are good for one-off events; values that late joiners and every client must agree on belong in networked state. Getting that split right is what made sessions stable as they grew.',
          'Headset limits. Downloads, logins and network calls use async/await so the app stays smooth in VR, and performance problems were found and fixed with the Unity Profiler on Quest 2 and 3.',
        ],
      },
      {
        heading: 'Results',
        paragraphs: [
          'Sessions went from about 30 to over 150 users at once, tested with more than 300. I was promoted from Junior to VR Engineer in April 2024 and mentored junior developers. A former manager described me as "the one to rely on".',
        ],
      },
    ],
  },
];

/** Games, XR pieces, simulations and early projects, from the CV, Itch.io and the original site. */
export const archive: Project[] = [
  {
    slug: 'foul-sea',
    title: 'Foul-Sea',
    pitch: 'A VR swimming experience about ocean pollution, made for my MA degree show.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design, build and exhibition',
    context: 'MA degree show, Goldsmiths',
    video: 'CqUme1OFHNo',
    stack: ['Unity', 'C#', 'VR'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'Purpose',
        paragraphs: [
          'Foul-Sea puts the player in the water to raise awareness of ocean pollution.',
        ],
      },
      {
        heading: 'What it does',
        paragraphs: [
          'A VR swimming simulation, shown at the Goldsmiths MA degree show with a 270-degree projection.',
        ],
      },
    ],
  },
  {
    slug: 'withdrawal',
    title: 'Withdrawal',
    pitch: 'A location-based AR murder mystery: diary clues unlock as you reach real places.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design and build',
    video: '3AHRYDUnNzE',
    stack: ['Unity', 'C#', 'AR', 'GPS'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'An AR mystery and scavenger hunt. Clues are written as diary entries, and geolocation triggers release the next part of the story when the player reaches the right spot, built around a pop-up book concept.',
        ],
      },
    ],
  },
  {
    slug: 'driveaholic',
    title: 'Driveaholic',
    pitch: 'A VR drink-driving simulator that shows how alcohol affects control of a car.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design and build',
    video: 'EJKLl1o_tJQ',
    stack: ['Unity', 'C#', 'VR'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'The player steers with the controllers while a simulated blood alcohol level rises. Visual distortion grows and the controls become less reliable, so the consequences of drinking and driving are felt rather than explained.',
        ],
      },
    ],
  },
  {
    slug: 'stranded',
    title: 'Stranded',
    pitch: 'A VR horror experience played from a wheelchair, moved with your hands.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design and build',
    stack: ['Unity', 'C#', 'VR'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'The player navigates a horror environment in a wheelchair, pushing the wheels with hand-based locomotion instead of a thumbstick.',
        ],
      },
    ],
  },
  {
    slug: 'oh-how-do-i-breathe',
    title: 'Oh, how do I breathe?',
    pitch: 'A short narrative VR piece about anxiety, set in the deep sea.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design and build',
    video: 'pGcON_Cm3bY',
    stack: ['Unity', 'VR'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [],
  },
  {
    slug: 'somewhere-beyond-the-sea',
    title: 'Somewhere Beyond the Sea',
    pitch: 'A procedural underwater diorama with coral, terrain layers and flocking fish.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design and build',
    video: 'yI6e_yieqkY',
    stack: ['Unity', 'C#', 'Procedural generation', 'Boids'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Itch.io profile', href: `${ITCH}/` }],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'Terrain layers and coral are generated procedurally, and the fish follow boids-style flocking rules.',
        ],
      },
    ],
  },
  {
    slug: 'ant-farm',
    title: 'Procedural Ant Farm',
    pitch: 'An ant colony simulation where ants find food by following pheromone trails.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: design and build',
    stack: ['Unity', 'C#', 'Simulation'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Itch.io profile', href: `${ITCH}/` }],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'An agent-based simulation: ants lay and follow pheromone trails, navigate around obstacles and adapt their behaviour. It is playable in the browser on Itch.io.',
        ],
      },
    ],
  },
  {
    slug: 'escape',
    title: 'Escape',
    pitch:
      'A PS1-style survival horror made in a week, where the hunter sees through your eyes and you see through hers.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: design and build',
    context: 'MA course, one-week brief on the theme "Lost and Found"',
    video: 'x-tyw9oJROM',
    stack: ['Unity', 'C#', 'WebGL'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Play on Itch.io', href: `${ITCH}/escape` }],
    icon: '/icons/escape.png',
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'The player is lost in a maze and must collect 15 jerry cans to start a generator at the centre and open the exit. A woman haunts the maze and grows more aggressive with every can. She avoids bright light, so lit areas are safe.',
          'Starting the generator turns her hostile, and the camera switches to her point of view: the player now sees themselves through the hunter, a second-person mechanic that makes the final run much harder.',
        ],
      },
      {
        heading: 'Build',
        paragraphs: [
          'Made in Unity in one week for an MA brief. It runs in the browser (WebGL) and on Windows; the Windows build is the more stable of the two.',
        ],
      },
    ],
  },
  {
    slug: 'instable',
    title: 'Instable',
    pitch: 'A short PS1-style atmospheric horror game, published on Itch.io.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: design and build',
    video: 'Mcm6ySkKVRs',
    stack: ['Unity'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Play on Itch.io', href: `${ITCH}/instable` }],
    icon: '/icons/instable.png',
    sections: [],
  },
  {
    slug: 'moonshine-crusaders',
    title: 'Moonshine Crusaders',
    pitch: 'A printable Wild West board game for several players.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: game design',
    stack: ['Board game design'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Itch.io profile', href: `${ITCH}/` }],
    sections: [],
  },
  {
    slug: 'merlin-war',
    title: "Merlin's War",
    pitch: 'A turn-based card battle game made in Unity, with animated abilities.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: design and build',
    period: '2020',
    video: '8vnJaGwUsjM',
    stack: ['Unity', 'C#'],
    featured: false,
    confirmed: true,
    links: [
      {
        label: 'Source on GitHub',
        href: 'https://github.com/AyyShush/Merlin-War-Card-Game',
      },
    ],
    sections: [],
  },
  {
    slug: 'text-adventure',
    title: 'Text Adventure',
    pitch: 'A terminal-style game in Unity: type commands, and the story branches.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: design and build',
    video: 'lWXffKAuHaM',
    stack: ['Unity', 'C#'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'Players type commands into a terminal-style screen. A small parser reads each command and the game follows branching logic to the next scene.',
        ],
      },
    ],
  },
  {
    slug: 'student-portal',
    title: 'Student and teacher web portal',
    pitch:
      'A database-backed web portal for students and teachers, with logins and assignment tracking.',
    category: 'web',
    status: 'archived',
    role: 'Student project: design and build',
    context: 'Bachelor of Computer Applications, IIPS',
    video: 'ftEZJavfR8E',
    stack: ['PHP', 'MySQL', 'HTML', 'CSS'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'A PHP and MySQL web application with login and assignment tracking for students and teachers. It was my first database-backed application, working across a browser interface and server-side logic.',
        ],
      },
    ],
  },
  {
    slug: 'gta-mods',
    title: 'GTA San Andreas mods',
    pitch: 'Early scripting and model swaps: my first experiments with changing existing software.',
    category: 'games',
    status: 'archived',
    role: 'Personal project',
    video: 'Zw4xdJDdjks',
    stack: ['Modding', '3D models'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [],
  },
];
