import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';

export interface PokeApiPokemon {
  id: number;
  name: string;
  imageUrl: string | null;
  types: string[];
}

/** Thin client for https://pokeapi.co used to validate and describe a Pokémon being caught. */
@Injectable()
export class PokeApiService {
  private readonly baseUrl = 'https://pokeapi.co/api/v2';

  async getPokemon(id: number): Promise<PokeApiPokemon> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/pokemon/${id}`);
    } catch {
      throw new BadGatewayException('Could not reach pokeapi.co');
    }
    if (response.status === 404) {
      throw new NotFoundException(`Pokémon ${id} does not exist`);
    }
    if (!response.ok) {
      throw new BadGatewayException(`pokeapi.co answered with status ${response.status}`);
    }

    const data: any = await response.json();
    return {
      id: data.id,
      name: data.name,
      imageUrl: data.sprites?.other?.['official-artwork']?.front_default ?? data.sprites?.front_default ?? null,
      types: (data.types ?? []).map((entry: { type: { name: string } }) => entry.type.name),
    };
  }
}
