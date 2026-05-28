import {
  doc,
  collection,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  Unsubscribe,
  DocumentData,
} from 'firebase/firestore';
import { db } from './config';
import { FirestoreRoom, FirestorePlayer, FirestoreAction } from '@/types/firebase';
import { GameType } from '@/types/game';

function generateRoomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

function randomAvatarColor(): string {
  const colors = [
    '#E05252', '#E07B52', '#E0C552', '#52E07B',
    '#52C5E0', '#7B52E0', '#E052C5', '#52E0C5',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// ─── Room ──────────────────────────────────────────────────────────────────

export async function createRoom(
  hostId: string,
  gameType: GameType,
  maxPlayers: number
): Promise<string> {
  const roomId = generateRoomId();
  const roomRef = doc(db, 'rooms', roomId);

  const roomData: Omit<FirestoreRoom, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
    roomId,
    gameType,
    status: 'waiting',
    hostId,
    createdAt: serverTimestamp(),
    maxPlayers,
    currentTurn: '',
    gameState: {},
    round: 0,
  };

  await setDoc(roomRef, roomData);
  return roomId;
}

export async function getRoom(roomId: string): Promise<FirestoreRoom | null> {
  const roomRef = doc(db, 'rooms', roomId);
  const snap = await getDoc(roomRef);
  return snap.exists() ? (snap.data() as FirestoreRoom) : null;
}

export async function updateRoom(
  roomId: string,
  data: Partial<FirestoreRoom>
): Promise<void> {
  const roomRef = doc(db, 'rooms', roomId);
  await updateDoc(roomRef, data as DocumentData);
}

export function subscribeToRoom(
  roomId: string,
  callback: (room: FirestoreRoom | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, 'rooms', roomId), (snap) => {
    callback(snap.exists() ? (snap.data() as FirestoreRoom) : null);
  });
}

// ─── Players ───────────────────────────────────────────────────────────────

export async function joinRoom(
  roomId: string,
  playerId: string,
  displayName: string,
  seatIndex: number
): Promise<void> {
  const playerRef = doc(db, 'rooms', roomId, 'players', playerId);
  const playerData: Omit<FirestorePlayer, 'lastSeen'> & { lastSeen: ReturnType<typeof serverTimestamp> } = {
    playerId,
    displayName,
    avatarColor: randomAvatarColor(),
    hand: [],
    isReady: false,
    isConnected: true,
    score: 0,
    seatIndex,
    lastSeen: serverTimestamp(),
  };
  await setDoc(playerRef, playerData);
}

export async function updatePlayer(
  roomId: string,
  playerId: string,
  data: Partial<FirestorePlayer>
): Promise<void> {
  const playerRef = doc(db, 'rooms', roomId, 'players', playerId);
  await updateDoc(playerRef, { ...data, lastSeen: serverTimestamp() } as DocumentData);
}

export function subscribeToPlayers(
  roomId: string,
  callback: (players: FirestorePlayer[]) => void
): Unsubscribe {
  const playersRef = collection(db, 'rooms', roomId, 'players');
  return onSnapshot(playersRef, (snap) => {
    const players = snap.docs.map((d) => d.data() as FirestorePlayer);
    callback(players.sort((a, b) => a.seatIndex - b.seatIndex));
  });
}

// ─── Actions ───────────────────────────────────────────────────────────────

export async function submitAction(
  roomId: string,
  playerId: string,
  action: string,
  payload: Record<string, unknown>
): Promise<void> {
  const actionsRef = collection(db, 'rooms', roomId, 'actions');
  const actionData: Omit<FirestoreAction, 'timestamp'> & { timestamp: ReturnType<typeof serverTimestamp> } = {
    playerId,
    action,
    payload,
    timestamp: serverTimestamp(),
    processed: false,
  };
  await addDoc(actionsRef, actionData);
}

export function subscribeToActions(
  roomId: string,
  callback: (action: FirestoreAction) => void
): Unsubscribe {
  const actionsRef = collection(db, 'rooms', roomId, 'actions');
  const q = query(actionsRef, orderBy('timestamp', 'asc'));
  return onSnapshot(q, (snap) => {
    snap.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const data = change.doc.data() as FirestoreAction;
        if (!data.processed) {
          callback(data);
        }
      }
    });
  });
}
