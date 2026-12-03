import { AuthResult, CaughtPokemon, CaughtQuery } from '../types';
import { http } from './http';

export const register = async (username: string, password: string): Promise<AuthResult> =>
  (await http.post<AuthResult>('/auth/register', { username, password })).data;

export const login = async (username: string, password: string): Promise<AuthResult> =>
  (await http.post<AuthResult>('/auth/login', { username, password })).data;

export const logout = async (): Promise<void> => {
  await http.post('/auth/logout');
};

/** Lists the user's caught Pokémon; filtering and sorting happen on the server. */
export const listCaught = async (query: CaughtQuery = {}): Promise<CaughtPokemon[]> => {
  const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined && value !== ''));
  return (await http.get<CaughtPokemon[]>('/pokemon/caught', { params })).data;
};

export const catchPokemon = async (pokemonId: number): Promise<CaughtPokemon> =>
  (await http.post<CaughtPokemon>(`/pokemon/${pokemonId}/catch`)).data;

export const releasePokemon = async (pokemonId: number): Promise<void> => {
  await http.delete(`/pokemon/${pokemonId}/catch`);
};
