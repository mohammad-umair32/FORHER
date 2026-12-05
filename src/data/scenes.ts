export type SceneKind = 'photo' | 'montage' | 'video' | 'title' | 'intertitle';
export type SceneTransition = 'dissolve' | 'dip' | 'whip' | 'iris';
export type LineStyle = 'subtitle' | 'title' | 'whisper' | 'intertitle';

export interface SceneLine {
  text: string;
  style: LineStyle;
  at?: number; // Optional normalized threshold (0..1)
}

export interface SceneDef {
  id: string;
  folder: string;
  kind: SceneKind;
  chapter?: string;
  lines: SceneLine[];
  music?: string; // trackId | 'silence' | 'keep'
  transition: SceneTransition;
  letterbox: boolean;
  durationVh?: number;
  commentary?: {
    src: string;
    text: string;
  };
}

export const SCENES: SceneDef[] = [
  {
    id: 'scene-01',
    folder: '01-how-it-began',
    kind: 'montage',
    chapter: 'How it began',
    music: 'tender',
    transition: 'dissolve',
    letterbox: true,
    lines: [
      { text: 'Early selfies, sunlit walks, and the quiet start of everything.', style: 'subtitle' },
      { text: 'Every small smile already felt like home.', style: 'whisper' },
    ],
  },
  {
    id: 'scene-02',
    folder: '02-first-impressions',
    kind: 'montage',
    chapter: 'Every detail I noticed',
    music: 'keep',
    transition: 'dip',
    letterbox: true,
    lines: [
      { text: 'Across the cafe table, inside glowing art rooms, or walking down the street.', style: 'subtitle' },
      { text: 'I was always quietly memorizing your smile.', style: 'whisper' },
    ],
  },
  {
    id: 'scene-03',
    folder: '03-laughed-until-we-cried',
    kind: 'montage',
    chapter: 'Caught mid-laugh',
    music: 'playful',
    transition: 'whip',
    letterbox: true,
    lines: [
      { text: 'Auto rides, goofy filters, and climbing trees just for a laugh.', style: 'subtitle' },
      { text: 'No one else turns ordinary streets into my favorite memory this fast.', style: 'subtitle' },
    ],
  },
  {
    id: 'scene-04',
    folder: '04-the-little-things',
    kind: 'intertitle',
    chapter: 'The little things',
    music: 'keep',
    transition: 'dip',
    letterbox: true,
    lines: [
      {
        text: 'It is never only the big nights. It is every crooked smile in an auto mirror, every quiet walk after dusk, and the way the whole mood lifts the moment you laugh.',
        style: 'intertitle',
      },
    ],
  },
  {
    id: 'scene-05',
    folder: '05-our-place',
    kind: 'montage',
    chapter: 'Right beside you',
    music: 'tender',
    transition: 'iris',
    letterbox: true,
    lines: [
      { text: 'Auto rides, Bandstand evenings, coastal breezes, and mall nights.', style: 'subtitle' },
      { text: 'Anywhere you are beside me becomes my favorite place.', style: 'whisper' },
    ],
  },
  {
    id: 'scene-07',
    folder: '07-golden-hour',
    kind: 'title',
    chapter: 'Twenty-One',
    music: 'keep',
    transition: 'dissolve',
    letterbox: false,
    lines: [
      { text: 'December 6 · Reel 21', style: 'title' },
      { text: 'Twenty-one years of making the world brighter just by being in it.', style: 'subtitle' },
    ],
  },
  {
    id: 'scene-08',
    folder: '08-in-every-light',
    kind: 'montage',
    chapter: 'In every light',
    music: 'tender',
    transition: 'dissolve',
    letterbox: true,
    lines: [
      { text: 'From quiet forest trails and painted canvases to neon mirror rooms and the sea.', style: 'subtitle' },
      { text: 'In every season and every light, I still look at you the exact same way.', style: 'whisper' },
    ],
  },
  {
    id: 'scene-09',
    folder: '09-still-falling',
    kind: 'montage',
    chapter: 'Still falling',
    music: 'keep',
    transition: 'iris',
    letterbox: true,
    lines: [
      { text: 'If this were an actual movie, this is where I pause the reel.', style: 'subtitle' },
      { text: 'Just to memorize your face in this exact light.', style: 'whisper' },
    ],
  },
];
