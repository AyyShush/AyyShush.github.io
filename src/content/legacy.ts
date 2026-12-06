/**
 * Content of the legacy OldPortfolio.exe adventure (the original indexold.html), kept as an
 * archive. Personal details from the original (email, location, age, form endpoint) are left
 * out; contact routes come from the build configuration like everywhere else.
 */
export const thingsIDo = [
  'Game and VR Development',
  '3D Modeling',
  'Texturing using Substance painter',
  'Pixel Art',
  'Web Development',
  'Casual Gaming',
];

export type Meter = 'primary' | 'success' | 'warning';
/** Self-assessed levels exactly as published in the original portfolio. */
export const legacySkills: {
  title: string;
  items: [name: string, value: number, meter: Meter][];
}[] = [
  {
    title: 'Graphic and Game Designing Softwares :',
    items: [
      ['Unity', 90, 'primary'],
      ['Blender', 90, 'primary'],
      ['Substance Painter', 80, 'success'],
      ['Photoshop', 70, 'success'],
      ['Unreal Engine', 50, 'warning'],
    ],
  },
  {
    title: 'Programming Knowledge :',
    items: [
      ['C++', 90, 'primary'],
      ['C sharp for unity', 90, 'primary'],
      ['C', 80, 'success'],
      ['Java', 70, 'warning'],
    ],
  },
  {
    title: 'Web Development Knowledge :',
    items: [
      ['JavaScript', 95, 'primary'],
      ['HTML', 90, 'primary'],
      ['PHP', 80, 'success'],
      ['CSS', 70, 'warning'],
      ['JQuery', 70, 'warning'],
    ],
  },
];

export interface Slide {
  n: number;
  caption: string;
  badge?: string;
  tone?: 'error' | 'primary' | 'success';
  video?: string;
}

/** The Work carousel (Slides/SlideList.txt and the original badges). */
export const slides: Slide[] = [
  {
    n: 1,
    caption: 'Student Teacher Education Portal',
    badge: 'Student Teacher Web Portal Demo Video',
    tone: 'error',
    video: 'https://youtu.be/ftEZJavfR8E',
  },
  { n: 2, caption: 'TileSet' },
  { n: 3, caption: 'Robot', badge: 'Robot Model in Unity', tone: 'primary' },
  { n: 4, caption: 'Solar System' },
  {
    n: 5,
    caption: 'Card Game',
    badge: 'Card Game Gameplay Video',
    tone: 'primary',
    video: 'https://youtu.be/8vnJaGwUsjM',
  },
  {
    n: 6,
    caption: 'Text Adventure',
    badge: 'Text Adventure Gameplay Video',
    tone: 'primary',
    video: 'https://youtu.be/lWXffKAuHaM',
  },
  { n: 7, caption: 'Color Switch Clone', badge: 'Color Switch Clone', tone: 'success' },
  {
    n: 8,
    caption: 'GTA San Andreas Mod',
    badge: 'Video Demo',
    tone: 'primary',
    video: 'https://www.youtube.com/watch?v=Zw4xdJDdjks',
  },
  {
    n: 9,
    caption: 'Pong 2D',
    badge: 'Pong 2D Gameplay Video',
    tone: 'primary',
    video: 'https://youtu.be/crPe077gKe8',
  },
  {
    n: 10,
    caption: 'Character Design Pixel Art',
    badge: 'Pixel Art Character Design',
    tone: 'primary',
  },
];
