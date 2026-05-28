import { create } from 'zustand';

interface PlayerState {
  playerId: string | null;
  displayName: string;
  avatarColor: string;
  isAnonymous: boolean;
  setPlayer: (id: string, name: string, color: string, anonymous: boolean) => void;
  setDisplayName: (name: string) => void;
  clearPlayer: () => void;
}

const DEFAULT_COLORS = [
  '#E05252', '#E07B52', '#E0C552', '#52E07B',
  '#52C5E0', '#7B52E0', '#E052C5', '#52E0C5',
];

function randomColor(): string {
  return DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)];
}

export const usePlayerStore = create<PlayerState>((set) => ({
  playerId: null,
  displayName: '',
  avatarColor: randomColor(),
  isAnonymous: true,
  setPlayer: (id, name, color, anonymous) =>
    set({ playerId: id, displayName: name, avatarColor: color, isAnonymous: anonymous }),
  setDisplayName: (name) => set({ displayName: name }),
  clearPlayer: () => set({ playerId: null, displayName: '', avatarColor: randomColor(), isAnonymous: true }),
}));
