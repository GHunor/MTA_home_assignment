import { create } from 'zustand';
import { getErrorMessage } from '../api/errors';
import * as backend from '../api/backend';
import * as pokeApi from '../api/pokeapi';
import { CaughtPokemon, PokemonDetail, PokemonRef } from '../types';

export const PAGE_SIZE = 60;

export interface Filters {
  type: string;
  search: string;
  caughtOnly: boolean;
  /** How many rows of the list are currently rendered ("Show more" adds PAGE_SIZE). */
  visibleCount: number;
}

interface PokemonState {
  // Cached data: each piece is fetched once, so going back never re-fetches.
  types: string[];
  allPokemon: PokemonRef[];
  byType: Record<string, PokemonRef[]>;
  details: Record<string, PokemonDetail>;
  caught: CaughtPokemon[];
  caughtLoaded: boolean;

  // UI state kept here so the list looks the same when you come back from a profile card.
  filters: Filters;
  pending: number;
  error: string | null;

  loadTypes: () => Promise<void>;
  loadAllPokemon: () => Promise<void>;
  loadByType: (type: string) => Promise<void>;
  loadDetail: (name: string) => Promise<void>;
  loadCaught: () => Promise<void>;
  catchPokemon: (pokemonId: number) => Promise<void>;
  releasePokemon: (pokemonId: number) => Promise<void>;
  setFilters: (changes: Partial<Omit<Filters, 'visibleCount'>>) => void;
  showMore: () => void;
  resetUserData: () => void;
}

/** Requests that are running right now, so the same request is never sent twice at once. */
const inflight = new Map<string, Promise<void>>();

const initialFilters: Filters = { type: '', search: '', caughtOnly: false, visibleCount: PAGE_SIZE };

export const usePokemonStore = create<PokemonState>()((set, get) => {
  /** Runs a fetch with a loading counter and error capture; duplicate keys share one request. */
  const run = (key: string, task: () => Promise<void>): Promise<void> => {
    const existing = inflight.get(key);
    if (existing) return existing;

    set((state) => ({ pending: state.pending + 1, error: null }));
    const promise = task()
      .catch((error) => set({ error: getErrorMessage(error) }))
      .finally(() => {
        inflight.delete(key);
        set((state) => ({ pending: state.pending - 1 }));
      });
    inflight.set(key, promise);
    return promise;
  };

  return {
    types: [],
    allPokemon: [],
    byType: {},
    details: {},
    caught: [],
    caughtLoaded: false,
    filters: initialFilters,
    pending: 0,
    error: null,

    loadTypes: () =>
      get().types.length > 0
        ? Promise.resolve()
        : run('types', async () => set({ types: await pokeApi.fetchTypes() })),

    loadAllPokemon: () =>
      get().allPokemon.length > 0
        ? Promise.resolve()
        : run('all', async () => set({ allPokemon: await pokeApi.fetchAllPokemon() })),

    loadByType: (type) =>
      get().byType[type]
        ? Promise.resolve()
        : run(`type:${type}`, async () => {
            const list = await pokeApi.fetchPokemonByType(type);
            set((state) => ({ byType: { ...state.byType, [type]: list } }));
          }),

    loadDetail: (name) =>
      get().details[name]
        ? Promise.resolve()
        : run(`detail:${name}`, async () => {
            const detail = await pokeApi.fetchPokemonDetail(name);
            set((state) => ({ details: { ...state.details, [name]: detail } }));
          }),

    loadCaught: () =>
      get().caughtLoaded
        ? Promise.resolve()
        : run('caught', async () => set({ caught: await backend.listCaught(), caughtLoaded: true })),

    // Catch / release throw on failure so the button that was clicked can show the error.
    catchPokemon: async (pokemonId) => {
      const caught = await backend.catchPokemon(pokemonId);
      set((state) => ({ caught: [caught, ...state.caught.filter((item) => item.pokemonId !== pokemonId)] }));
    },

    releasePokemon: async (pokemonId) => {
      await backend.releasePokemon(pokemonId);
      set((state) => ({ caught: state.caught.filter((item) => item.pokemonId !== pokemonId) }));
    },

    setFilters: (changes) => set((state) => ({ filters: { ...state.filters, ...changes, visibleCount: PAGE_SIZE } })),

    showMore: () => set((state) => ({ filters: { ...state.filters, visibleCount: state.filters.visibleCount + PAGE_SIZE } })),

    /** Forget everything that belongs to a specific user (called on login and logout). */
    resetUserData: () => {
      inflight.delete('caught');
      set({ caught: [], caughtLoaded: false, filters: initialFilters });
    },
  };
});
