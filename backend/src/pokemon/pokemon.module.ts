import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CaughtPokemon } from './caught-pokemon.entity';
import { PokeApiService } from './pokeapi.service';
import { PokemonController } from './pokemon.controller';
import { PokemonService } from './pokemon.service';

@Module({
  imports: [TypeOrmModule.forFeature([CaughtPokemon]), AuthModule],
  controllers: [PokemonController],
  providers: [PokemonService, PokeApiService],
})
export class PokemonModule {}
