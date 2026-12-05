export interface CastMember {
  id: string;
  imageKey: string;
  fallbackIndex: number;
  name: string;
  role: string;
  ageOrDetail: string;
  occupation: string;
  knownFor: string;
}

export const CAST: CastMember[] = [
  {
    id: 'her',
    imageKey: 'her',
    fallbackIndex: 3,
    name: 'Shabnam',
    role: 'Leading Lady',
    ageOrDetail: 'Age 21',
    occupation: 'Making every room warmer just by walking in',
    knownFor: 'Her 10/10 laugh and refusing to take a bad photo',
  },
  {
    id: 'him',
    imageKey: 'him',
    fallbackIndex: 1,
    name: 'Umair',
    role: 'Co-Star & Director',
    ageOrDetail: 'Age 22',
    occupation: 'Overthinking gifts & staring at her',
    knownFor: 'Saying the moon is beautiful while looking right at her',
  },
  {
    id: 'outfits',
    imageKey: 'outfits',
    fallbackIndex: 0,
    name: 'The Outfits',
    role: 'Costume Department',
    ageOrDetail: 'Season 21',
    occupation: 'Making every sidewalk look like a runway',
    knownFor: 'Turning every auto ride and walk into a fit check',
  },
];
