/** Shared TypeScript types. */

export interface User {
  id: number;
  username: string;
}

export interface AuthResult {
  accessToken: string;
  user: User;
}

/** A Pokémon as listed by pokeapi.co (name + id only). */
export interface PokemonRef {
  id: number;
  name: string;
}

/** Everything the profile card shows. */
export interface PokemonDetail {
  id: number;
  name: string;
  imageUrl: string | null;
  weightKg: number;
  heightM: number;
  /** Non-hidden abilities only. */
  abilities: string[];
  types: string[];
}

/** A Pokémon caught by the logged-in user (returned by our backend). */
export interface CaughtPokemon {
  pokemonId: number;
  name: string;
  imageUrl: string | null;
  types: string[];
  caughtAt: string;
}

export type SortField = 'caughtAt' | 'name' | 'pokemonId';
export type SortOrder = 'asc' | 'desc';

export interface CaughtQuery {
  search?: string;
  type?: string;
  sortBy?: SortField;
  order?: SortOrder;
}
