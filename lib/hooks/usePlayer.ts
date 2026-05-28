import { useEffect } from 'react';
import { usePlayerStore } from '@/store/playerStore';
import { subscribeToAuthState } from '@/lib/firebase/auth';

export function usePlayer() {
  const store = usePlayerStore();

  useEffect(() => {
    const unsub = subscribeToAuthState((user) => {
      if (user) {
        store.setPlayer(
          user.uid,
          user.displayName ?? 'Guest',
          store.avatarColor,
          user.isAnonymous
        );
      } else {
        store.clearPlayer();
      }
    });
    return unsub;
  }, []);

  return {
    playerId: store.playerId,
    displayName: store.displayName,
    avatarColor: store.avatarColor,
    isAnonymous: store.isAnonymous,
    isAuthenticated: !!store.playerId,
  };
}
