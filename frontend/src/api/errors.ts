import axios from 'axios';

/** Turns any thrown error into a message that is safe to show to the user. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join('. ');
    if (typeof message === 'string') return message;
    if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
    if (error.response.status === 404) return 'We could not find that Pokémon.';
  }
  return 'Something went wrong. Please try again.';
}
