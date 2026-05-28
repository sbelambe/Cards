import { Timestamp } from 'firebase/firestore';
import { Card, GameType, GameStatus } from './game';

export interface FirestoreRoom {
  roomId: string;
  gameType: GameType;
  status: GameStatus;
  hostId: string;
  createdAt: Timestamp;
  maxPlayers: number;
  currentTurn: string;
  gameState: Record<string, unknown>;
  round: number;
}

export interface FirestorePlayer {
  playerId: string;
  displayName: string;
  avatarColor: string;
  hand: Card[];
  isReady: boolean;
  isConnected: boolean;
  score: number;
  seatIndex: number;
  lastSeen: Timestamp;
}

export interface FirestoreAction {
  playerId: string;
  action: string;
  payload: Record<string, unknown>;
  timestamp: Timestamp;
  processed: boolean;
}
