import { useEffect, useCallback } from 'react';
import { useLobbyStore } from '@/store/lobbyStore';
import { usePlayerStore } from '@/store/playerStore';
import {
  createRoom,
  getRoom,
  joinRoom,
  subscribeToRoom,
  subscribeToPlayers,
  updateRoom,
} from '@/lib/firebase/firestore';
import { GameType, LobbyPlayer, RoomState } from '@/types/game';
import { FirestoreRoom, FirestorePlayer } from '@/types/firebase';

export function useLobby() {
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();

  const createGame = useCallback(async (gameType: GameType): Promise<string | null> => {
    if (!playerStore.playerId) return null;
    try {
      const maxPlayers = gameType === 'war' ? 2 : gameType === 'spoons' ? 8 : 6;
      const roomId = await createRoom(playerStore.playerId, gameType, maxPlayers);
      await joinRoom(roomId, playerStore.playerId, playerStore.displayName, 0);
      lobbyStore.setRoomId(roomId);
      lobbyStore.setIsHost(true);
      return roomId;
    } catch (err) {
      console.error('Failed to create game:', err);
      return null;
    }
  }, [playerStore.playerId, playerStore.displayName]);

  const joinGame = useCallback(async (roomId: string): Promise<boolean> => {
    if (!playerStore.playerId) return false;
    try {
      const room = await getRoom(roomId.toUpperCase());
      if (!room || room.status !== 'waiting') return false;
      const seatIndex = (room.gameState as { playerCount?: number })?.playerCount ?? 1;
      await joinRoom(roomId.toUpperCase(), playerStore.playerId, playerStore.displayName, seatIndex);
      lobbyStore.setRoomId(roomId.toUpperCase());
      lobbyStore.setIsHost(false);
      return true;
    } catch (err) {
      console.error('Failed to join game:', err);
      return false;
    }
  }, [playerStore.playerId, playerStore.displayName]);

  const startGame = useCallback(async () => {
    if (!lobbyStore.roomId || !lobbyStore.isHost) return;
    await updateRoom(lobbyStore.roomId, { status: 'playing' });
  }, [lobbyStore.roomId, lobbyStore.isHost]);

  useEffect(() => {
    if (!lobbyStore.roomId) return;
    const roomId = lobbyStore.roomId;

    const unsubRoom = subscribeToRoom(roomId, (room: FirestoreRoom | null) => {
      if (!room) return;
      lobbyStore.setRoom({
        roomId: room.roomId,
        gameType: room.gameType,
        status: room.status,
        hostId: room.hostId,
        maxPlayers: room.maxPlayers,
        currentTurn: room.currentTurn,
        round: room.round,
      });
    });

    const unsubPlayers = subscribeToPlayers(roomId, (players: FirestorePlayer[]) => {
      const lobbyPlayers: LobbyPlayer[] = players.map((p) => ({
        id: p.playerId,
        name: p.displayName,
        avatarColor: p.avatarColor,
        isReady: p.isReady,
        isConnected: p.isConnected,
        isHost: p.playerId === lobbyStore.room?.hostId,
      }));
      lobbyStore.setPlayers(lobbyPlayers);
    });

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [lobbyStore.roomId]);

  return {
    roomId: lobbyStore.roomId,
    room: lobbyStore.room,
    players: lobbyStore.players,
    isHost: lobbyStore.isHost,
    selectedGame: lobbyStore.selectedGame,
    createGame,
    joinGame,
    startGame,
    setSelectedGame: lobbyStore.setSelectedGame,
  };
}
