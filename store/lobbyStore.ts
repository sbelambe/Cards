import { create } from 'zustand';
import { GameType, LobbyPlayer, RoomState } from '@/types/game';

interface LobbyState {
  roomId: string | null;
  gameType: GameType | null;
  room: RoomState | null;
  players: LobbyPlayer[];
  isHost: boolean;
  selectedGame: GameType | null;
  setRoom: (room: RoomState) => void;
  setPlayers: (players: LobbyPlayer[]) => void;
  setIsHost: (isHost: boolean) => void;
  setSelectedGame: (game: GameType) => void;
  setRoomId: (id: string) => void;
  clearLobby: () => void;
}

export const useLobbyStore = create<LobbyState>((set) => ({
  roomId: null,
  gameType: null,
  room: null,
  players: [],
  isHost: false,
  selectedGame: null,
  setRoom: (room) => set({ room, roomId: room.roomId, gameType: room.gameType }),
  setPlayers: (players) => set({ players }),
  setIsHost: (isHost) => set({ isHost }),
  setSelectedGame: (game) => set({ selectedGame: game }),
  setRoomId: (id) => set({ roomId: id }),
  clearLobby: () =>
    set({ roomId: null, gameType: null, room: null, players: [], isHost: false }),
}));
