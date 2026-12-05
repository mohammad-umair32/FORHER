export interface ChapterDef {
  id: string;
  reel: number;
  label: string;
  music?: string;
}

export const CONFIG = {
  herName: 'Shabnam',
  herNickname: "Shab's",
  myName: 'Umair',
  age: 21,
  candles: 21,
  dates: {
    birthday: '2026-12-06',
    herBirth: '2005-12-06',
    myBirth: '2004-04-09',
    togetherSince: '2024-05-18',
  },
  runtimeMinutes: 12,
  // Set to an ISO timestamp (e.g. '2026-12-06T00:00:00') to lock behind a countdown until her birthday
  unlockAt: null as string | null,
  gestureWords: ['I', 'love', 'you', 'so', 'much'] as [string, string, string, string, string],
  loopWhenDone: false,
  showCredits: true,
  showPostCreditsStinger: true,
  posterPhotoIndex: 0, // Index in cast/reel photos for the souvenir poster
  confessionVideo: {
    src: '/media/confession/confession.mp4',
    poster: '',
    captions: '/media/confession/captions.vtt',
  },
  chapters: [
    { id: 'opening', reel: 0, label: 'Opening Titles', music: 'chaar-kadam' },
    { id: 'cast', reel: 1, label: 'Meet the Cast', music: 'keep' },
    { id: 'portrait', reel: 1, label: 'Living Portrait', music: 'keep' },
    { id: 'fitchecks', reel: 1, label: 'Fit Check Files', music: 'keep' },
    { id: 'awards', reel: 1, label: 'Awards Night', music: 'keep' },
    { id: 'scenes', reel: 2, label: 'Our Story', music: 'keep' },
    { id: 'reel', reel: 2, label: '35mm Reel', music: 'keep' },
    { id: 'intermission', reel: 2, label: 'Intermission', music: 'keep' },
    { id: 'heart', reel: 3, label: 'Every Language', music: 'keep' },
    { id: 'gesture', reel: 3, label: 'With Your Hands', music: 'keep' },
    { id: 'moons', reel: 3, label: 'Two Moons', music: 'keep' },
    { id: 'finale', reel: 3, label: 'The Confession', music: 'silence' },
  ] as ChapterDef[],
} as const;
