import axios from 'axios';
import { PokemonDetail, PokemonRef } from '../types';

/** Client for https://pokeapi.co (public, no login needed). */
const pokeApi = axios.create({ baseURL: 'https://pokeapi.co/api/v2' });

interface NamedResource {
  name: string;
  url: string;
}

/** ".../pokemon/25/" -> 25 */
const idFromUrl = (url: string): number => Number(url.match(/\/pokemon\/(\d+)\/?$/)?.[1] ?? 0);

const toRef = ({ name, url }: NamedResource): PokemonRef => ({ name, id: idFromUrl(url) });

export const fetchTypes = async (): Promise<string[]> => {
  const { data } = await pokeApi.get<{ results: NamedResource[] }>('/type', { params: { limit: 100 } });
  return data.results.map((type) => type.name);
};

export const fetchAllPokemon = async (): Promise<PokemonRef[]> => {
  const { data } = await pokeApi.get<{ results: NamedResource[] }>('/pokemon', { params: { limit: 100000 } });
  return data.results.map(toRef);
};

export const fetchPokemonByType = async (type: string): Promise<PokemonRef[]> => {
  const { data } = await pokeApi.get<{ pokemon: { pokemon: NamedResource }[] }>(`/type/${encodeURIComponent(type)}`);
  return data.pokemon.map((entry) => toRef(entry.pokemon));
};

interface PokemonResponse {
  id: number;
  name: string;
  weight: number;
  height: number;
  abilities: { is_hidden: boolean; ability: { name: string } }[];
  types: { type: { name: string } }[];
  sprites: {
    front_default: string | null;
    other?: { 'official-artwork'?: { front_default: string | null } };
  };
}

export const fetchPokemonDetail = async (name: string): Promise<PokemonDetail> => {
  const { data } = await pokeApi.get<PokemonResponse>(`/pokemon/${encodeURIComponent(name)}`);
  return {
    id: data.id,
    name: data.name,
    imageUrl: data.sprites.other?.['official-artwork']?.front_default ?? data.sprites.front_default,
    weightKg: data.weight / 10, // PokeAPI uses hectograms
    heightM: data.height / 10, // PokeAPI uses decimetres
    abilities: data.abilities.filter((entry) => !entry.is_hidden).map((entry) => entry.ability.name),
    types: data.types.map((entry) => entry.type.name),
  };
};
