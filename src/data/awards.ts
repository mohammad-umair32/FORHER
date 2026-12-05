export interface AwardCategory {
  id: string;
  category: string;
  nomineeNote: string;
  winnerLine: string;
  fallbackIndex: number;
}

export const AWARDS: AwardCategory[] = [
  {
    id: 'outfit',
    category: 'Best Outfit',
    nomineeNote: 'Every single fit check you pretended was "just thrown on".',
    winnerLine: 'Uncontested. Not even a close second.',
    fallbackIndex: 21,
  },
  {
    id: 'smile',
    category: 'Best Smile',
    nomineeNote: 'For the exact look that resets my whole day in half a second.',
    winnerLine: 'Wins in every lighting, especially golden hour.',
    fallbackIndex: 0,
  },
  {
    id: 'laugh',
    category: 'Best Laugh',
    nomineeNote: 'Specifically the silent wheeze right before you lean on my shoulder.',
    winnerLine: 'My favorite sound on earth.',
    fallbackIndex: 4,
  },
  {
    id: 'hugs',
    category: 'Best Hugs',
    nomineeNote: 'Ten out of ten stillness. Zero desire to ever let go first.',
    winnerLine: 'Lifetime achievement award.',
    fallbackIndex: 31,
  },
  {
    id: 'taste',
    category: 'Best Taste in Boyfriend',
    nomineeNote: 'Obviously a completely unbiased jury decision.',
    winnerLine: 'I accept this trophy on your behalf.',
    fallbackIndex: 35,
  },
];
