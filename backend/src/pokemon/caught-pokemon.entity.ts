import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** A Pokémon caught by a user. One row per (user, pokemon). */
@Entity('caught_pokemon')
@Index(['userId', 'pokemonId'], { unique: true })
export class CaughtPokemon {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'integer' })
  userId!: number;

  /** The id used by pokeapi.co. */
  @Column({ type: 'integer' })
  pokemonId!: number;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar', nullable: true })
  imageUrl!: string | null;

  /** Types stored as ",fire,flying," so a type can be matched with LIKE '%,fire,%'. */
  @Column({ type: 'varchar', default: ',' })
  types!: string;

  @CreateDateColumn()
  caughtAt!: Date;
}
