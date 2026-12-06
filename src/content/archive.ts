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
    pitch:
      'A retro-styled VR drink-driving simulator, made to educate people and raise awareness about driving under the influence of alcohol.',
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
          'The gameplay video was published on YouTube on 17 January 2022.',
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
    pitch:
      'A short narrative VR experience about a submarine captain, an alarm, and the habit of jumping to conclusions.',
    category: 'xr',
    status: 'archived',
    role: 'Personal project: story, design and build',
    video: 'pGcON_Cm3bY',
    stack: ['Unity', 'VR'],
    featured: false,
    confirmed: true,
    links: [],
    sections: [
      {
        heading: 'Story',
        paragraphs: [
          'A submarine captain wakes to an alarm ringing through the submarine as it travels through the water. What is the problem, and can you fix it? Do not forget to jump to some hasty conclusions on the way.',
          'It is based on my own habit of jumping to conclusions out of anxiety instead of analysing a problem and dealing with it, which gave the piece its counter-intuitive ending.',
        ],
      },
      {
        heading: 'How it plays',
        paragraphs: [
          'In walk mode the player moves with the controller d-pads. In the ocean they swim by moving their hands as if swimming. Players can stay to watch the whales and fish, or swim with them, and there are small "happenings" around the ocean.',
          'The dialogue was generated with 15.ai, so the voices can sound a little odd.',
        ],
      },
    ],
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
          'The sea bed is generated with Perlin noise. Corals are grown with a space colonisation algorithm in two variations, depending on how the coral "food" is distributed in 3D space: in a cone or in a sphere. Fish follow boids-style flocking rules.',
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
    context: 'Coursework (APG CW 1)',
    stack: ['Unity', 'C#', 'Simulation'],
    featured: false,
    confirmed: true,
    links: [
      { label: 'Itch.io profile', href: `${ITCH}/` },
      {
        label: 'Walking ant sprite (OpenGameArt)',
        href: 'https://opengameart.org/content/walking-ant-with-parts-and-rigged-spriter-file',
      },
    ],
    sections: [
      {
        heading: 'What it does',
        paragraphs: [
          'An agent-based simulation: ants lay and follow pheromone trails, navigate around obstacles and adapt their behaviour. It is playable in the browser on Itch.io.',
          'Sliders and buttons change the simulation. The middle mouse button pans and zooms for a closer look, and in ant mode a click drops food for the ants.',
        ],
      },
      {
        heading: 'Credits',
        paragraphs: ['Walking ant sprite from OpenGameArt.'],
      },
    ],
  },
  {
    slug: 'woodland-whispers-coffeehouse',
    title: 'Woodland Whispers Coffeehouse',
    pitch:
      "A cosy winter café game made by a team of four: play the woodland witch, read your animal guests' feelings in a magic mirror and brew them the perfect drink.",
    category: 'games',
    status: 'archived',
    role: 'Original concept, game design, programming, level design, technical implementation and production (team of four)',
    context: 'Game jam entry',
    stack: ['FMOD', 'WebGL', 'Windows'],
    featured: false,
    confirmed: true,
    links: [
      { label: 'Play on Itch.io', href: `${ITCH}/woodland-whispers-coffeehouse` },
      { label: 'Marianna Czeska (art)', href: 'https://instagram.com/animacjem' },
      { label: 'Dani (character art and UI)', href: 'https://instagram.com/kinda.trxsh' },
      { label: 'Christian Mietke (music and sound)', href: 'https://www.mietke.com' },
    ],
    sections: [
      {
        heading: 'What it is',
        paragraphs: [
          'You are the local woodland witch, preparing brews to keep your animal guests warm and cosy through a harsh winter. A magical mirror shows how each customer feels, you brew them their perfect drink, and you expand the café by unlocking new decorative tiles.',
          'Keep the fireplace burning: from day 2, guests left in the cold can freeze into snowmen, and the fireplace thaws them out.',
        ],
      },
      {
        heading: 'Credits',
        paragraphs: [
          'Frosty (me): original concept, game design, programming, level design, technical implementation and production.',
          'Marianna Czeska (@manianka): environment art, witch character design, key visuals, cover art and Itch.io page design.',
          'Dani: snowy background, customer character design, character art and UI design.',
          'Christian Mietke: original soundtrack, sound design and FMOD integration.',
        ],
      },
      {
        heading: 'Known issues',
        paragraphs: [
          "In the browser, click anywhere on the main menu if there is no sound. Frozen customers can stall a day, so thaw them at the fireplace. Play full screen or use the Windows build for reliable mouse panning (screen edges or the middle mouse button). Fixes from player feedback were planned for after the jam's voting period.",
        ],
      },
    ],
  },
  {
    slug: 'suck',
    title: 'S.U.C.K.',
    pitch:
      "A satirical office game: you are the assistant to The Boss of the Super Upper Class Korperation. Do his tasks and don't get fired.",
    category: 'games',
    status: 'archived',
    role: 'Personal project: design and build',
    stack: ['Game design'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Itch.io profile', href: `${ITCH}/` }],
    sections: [
      {
        heading: 'What it is',
        paragraphs: [
          'The Boss is too busy being important to do anything mundane, so that is where you come in. You do his tasks and try not to get fired. Sounds easy, right?',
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
    stack: ['Unity', 'C#', 'WebGL', 'Blender'],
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
          'Made in Unity in one week for an MA brief, like Instable before it. I modelled everything in Blender and textured it with textures.com, and the characters are based on friends. It runs in the browser (WebGL) and on Windows; the Windows build is the more stable of the two.',
          "It was also a chance to experiment with the pursuer's AI, which I may reuse in a future game.",
        ],
      },
    ],
  },
  {
    slug: 'instable',
    title: 'Instable',
    pitch:
      'A short PS1-style horror: fetch a forgotten medical report from the office as a psychotic episode begins, guided in the dark by your sense of touch.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: design and build',
    context: 'MA course, one-week brief',
    video: 'Mcm6ySkKVRs',
    stack: ['Unity', 'C#'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Download on Itch.io (Windows)', href: `${ITCH}/instable` }],
    icon: '/icons/instable.png',
    sections: [
      {
        heading: 'Story',
        paragraphs: [
          'You have left a serious medical report at the office without reading it. A short trip to fetch it sounds easy, until your psychotic episode starts and all hell breaks loose.',
        ],
      },
      {
        heading: 'The mechanic',
        paragraphs: [
          'When the lights go out, circles guide the way. They stand for the sensations in your hands: each circle grows or shrinks with the distance to the nearest object on its side, independently, because something may be closer on your left than on your right.',
          'Controls: W, A and D to move, the mouse to look around, and E to use the elevators when they work.',
          'It is a featurette of mechanics I wanted to explore while learning game development, not a final build.',
        ],
      },
    ],
  },
  {
    slug: 'moonshine-crusaders',
    title: 'Moonshine Crusaders',
    pitch:
      'A printable Wild West board game: rival gangs race to the treasure of Mount Bernte, trading resources, cards and duels on the way.',
    category: 'games',
    status: 'archived',
    role: 'Personal project: game design',
    stack: ['Board game design'],
    featured: false,
    confirmed: true,
    links: [{ label: 'Itch.io profile', href: `${ITCH}/` }],
    sections: [
      {
        heading: 'How it plays',
        paragraphs: [
          'Each player is an infamous gang racing to take the treasure hidden on Mount Bernte. Gangs start with 150 resources and spend one per step, unless an event is affecting their movement. A gang that runs short can skip a turn to gain 5, while its members rob nearby farmsteads.',
          'Locations trigger random event cards. Players counter them with cards from their own deck, bought in towns for 20 resources each (and sold back for 15). At a town centre a gang can loot, buy a card or do nothing, and is protected from duels.',
          'When one gang passes another they duel: five rounds of a Wild West stone, paper, scissors (gun, lasso, metal plate). The winner moves the rest of the dice roll forward and the loser moves it backwards.',
          'Branching trails let players choose between longer, safer routes and shorter, crowded ones. On the final trail, rolling past the treasure means waiting a turn and trying again.',
        ],
      },
      {
        heading: 'Files',
        paragraphs: [
          'A name-your-own-price download on Itch.io, in low-quality (1.9 MB) and high-quality (424 MB) print versions.',
        ],
      },
    ],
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
