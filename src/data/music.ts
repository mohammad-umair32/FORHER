export interface TrackDef {
  id: string;
  title: string;
  artist: string;
  src: string;
  start?: number;
  loop?: boolean;
  volume?: number;
}

export const TRACKS: TrackDef[] = [
  {
    id: 'chaar-kadam',
    title: 'Chaar Kadam',
    artist: 'Shaan & Shreya Ghoshal',
    src: '/audio/chaar-kadam.mp3',
    start: 0,
    loop: false,
    volume: 0.72,
  },
  {
    id: 'hai-apna-dil',
    title: 'Hai Apna Dil To Awara',
    artist: 'Hemant Kumar & S. D. Burman',
    src: '/audio/hai-apna-dil.mp3',
    start: 0,
    loop: false,
    volume: 0.75,
  },
  {
    id: 'tera-hone-laga-hoon',
    title: 'Tera Hone Laga Hoon',
    artist: 'Atif Aslam & Alisha Chinai',
    src: '/audio/tera-hone-laga-hoon.mp3',
    start: 0,
    loop: false,
    volume: 0.75,
  },
  {
    id: 'ishqa',
    title: 'Ishqa',
    artist: 'Dar E Nijaat',
    src: '/audio/ishqa.mp3',
    start: 0,
    loop: false,
    volume: 0.75,
  },
];

// Map any scene cue aliases cleanly so tracks play smoothly in sequence without mid-song jumps
const CUE_ALIASES: Record<string, string> = {
  opening: 'chaar-kadam',
  playful: 'chaar-kadam',
  tender: 'chaar-kadam',
  nostalgic: 'chaar-kadam',
};

export function getTrackById(id: string): TrackDef | undefined {
  const resolved = CUE_ALIASES[id] ?? id;
  return TRACKS.find((t) => t.id === resolved);
}
