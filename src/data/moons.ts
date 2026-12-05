import { CONFIG } from './config';

export const MOONS_DATA = {
  her: {
    src: '/images/moons/her.webp',
    fallbackSrc: '/images/moons/her.webp',
    name: CONFIG.herName,
    dateLabel: '6 December 2005',
    phaseLabel: 'Waxing Crescent · 28% lit',
    alt: 'Waxing crescent moon lit on the right side, photographed for 6 December 2005.',
  },
  his: {
    src: '/images/moons/his.webp',
    fallbackSrc: '/images/moons/his.webp',
    name: CONFIG.myName,
    dateLabel: '9 April 2004',
    phaseLabel: 'Waning Gibbous · 75% lit',
    alt: 'Waning gibbous moon lit on the left side, photographed for 9 April 2004.',
  },
  mergedImage: '/images/moons/full-moon.webp',
  openingLine: 'The moon is beautiful, isn’t it?',
  mergeLine: 'Alone, we are partial moons. Together, a full one.',
  story: [
    'I asked if the moon was beautiful.',
    'You looked up at the night sky.',
    'I was looking at you.',
  ],
  credit: 'Moon imagery: NASA Scientific Visualization Studio',
} as const;
