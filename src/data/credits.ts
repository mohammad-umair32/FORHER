import { CONFIG } from './config';

export interface CreditRow {
  role: string;
  name: string;
}

export const CREDITS_DATA = {
  title: `HAPPY BIRTHDAY, ${CONFIG.herName}`,
  rows: [
    { role: 'Starring', name: `${CONFIG.herName} as Herself` },
    { role: 'With', name: `${CONFIG.myName} as the guy still staring` },
    { role: 'Costume Design', name: CONFIG.herName },
    { role: 'Also Starring', name: 'Every outfit you pretended was casual' },
    { role: 'Director of Photography', name: 'Every golden hour we caught' },
    { role: 'Based On', name: 'A true story' },
    { role: 'Special Thanks', name: 'Late-night calls, auto rides, and your laugh' },
  ] as CreditRow[],
  finalLine: 'Thank you for existing. I love you.',
  postCreditsCoupon: {
    label: 'GOOD FOR ONE DATE OF YOUR CHOICE',
    sublabel: `Redeemable anytime · Issued 6 Dec 2026 · ${CONFIG.myName}`,
  },
} as const;
