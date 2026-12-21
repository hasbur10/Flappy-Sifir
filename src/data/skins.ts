import { BirdSkin } from '../types/game';

export const BIRD_SKINS: Record<string, BirdSkin> = {
  yellow: {
    id: 'yellow',
    name: 'Si Kuning',
    bodyColor: '#FACC15', // yellow-400
    bellyColor: '#FEF08A', // yellow-200
    wingColor: '#F59E0B', // amber-500
    beakColor: '#F97316', // orange-500
    emoji: '🐥',
  },
  blue: {
    id: 'blue',
    name: 'Si Biru',
    bodyColor: '#38BDF8', // sky-400
    bellyColor: '#BAE6FD', // sky-200
    wingColor: '#0284C7', // sky-600
    beakColor: '#F59E0B', // amber-500
    emoji: '🦜',
  },
  pink: {
    id: 'pink',
    name: 'Si Comel',
    bodyColor: '#F472B6', // pink-400
    bellyColor: '#FBCFE8', // pink-200
    wingColor: '#DB2777', // pink-600
    beakColor: '#F59E0B',
    emoji: '🦩',
  },
  green: {
    id: 'green',
    name: 'Si Hijau',
    bodyColor: '#4ADE80', // green-400
    bellyColor: '#BBF7D0', // green-200
    wingColor: '#16A34A', // green-600
    beakColor: '#EA580C',
    emoji: '🐦',
  },
};
