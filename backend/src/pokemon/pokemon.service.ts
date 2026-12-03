import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CaughtPokemon } from './caught-pokemon.entity';
import { ListCaughtDto } from './dto/list-caught.dto';
import { PokeApiService } from './pokeapi.service';

/** What the API returns for a caught Pokémon. */
export interface CaughtPokemonView {
  pokemonId: number;
  name: string;
  imageUrl: string | null;
  types: string[];
  caughtAt: Date;
}

/** Catch, release and list logic. Every method is scoped to one user id. */
@Injectable()
export class PokemonService {
  constructor(
    @InjectRepository(CaughtPokemon) private readonly repo: Repository<CaughtPokemon>,
    private readonly pokeApi: PokeApiService,
  ) {}

  /** Lists the user's caught Pokémon with optional filtering and sorting. */
  async listCaught(userId: number, { search, type, sortBy, order }: ListCaughtDto): Promise<CaughtPokemonView[]> {
    const query = this.repo.createQueryBuilder('c').where('c.userId = :userId', { userId });

    if (search?.trim()) {
      query.andWhere('LOWER(c.name) LIKE :search', { search: `%${search.trim().toLowerCase()}%` });
    }
    if (type?.trim()) {
      query.andWhere('c.types LIKE :type', { type: `%,${type.trim().toLowerCase()},%` });
    }

    // sortBy is validated against a whitelist by the DTO, so it is safe to use here.
    query.orderBy(`c.${sortBy}`, order === 'asc' ? 'ASC' : 'DESC').addOrderBy('c.id', 'DESC');

    return (await query.getMany()).map((row) => this.toView(row));
  }

  /** Catches a Pokémon. Catching one that is already caught just returns it. */
  async catch(userId: number, pokemonId: number): Promise<CaughtPokemonView> {
    const existing = await this.repo.findOne({ where: { userId, pokemonId } });
    if (existing) return this.toView(existing);

    const pokemon = await this.pokeApi.getPokemon(pokemonId);
    const saved = await this.repo.save(
      this.repo.create({
        userId,
        pokemonId: pokemon.id,
        name: pokemon.name,
        imageUrl: pokemon.imageUrl,
        types: `,${pokemon.types.join(',')},`,
      }),
    );
    return this.toView(saved);
  }

  /** Releases a Pokémon. Releasing one that is not caught does nothing. */
  async release(userId: number, pokemonId: number): Promise<void> {
    await this.repo.delete({ userId, pokemonId });
  }

  private toView(row: CaughtPokemon): CaughtPokemonView {
    return {
      pokemonId: row.pokemonId,
      name: row.name,
      imageUrl: row.imageUrl,
      types: row.types.split(',').filter(Boolean),
      caughtAt: row.caughtAt,
    };
  }
}
