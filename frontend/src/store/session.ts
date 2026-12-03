import * as backend from '../api/backend';
import { AuthResult } from '../types';
import { useAuthStore } from './authStore';
import { usePokemonStore } from './pokemonStore';

/** Saves the login result and clears data left over from any previous user. */
export function startSession({ accessToken, user }: AuthResult): void {
  usePokemonStore.getState().resetUserData();
  useAuthStore.getState().setSession(accessToken, user);
}

/** Logs out on the server (best effort) and then locally. */
export async function endSession(): Promise<void> {
  try {
    await backend.logout();
  } catch {
    // The token may already be invalid; we still want to log out locally.
  }
  useAuthStore.getState().clearSession();
  usePokemonStore.getState().resetUserData();
}
