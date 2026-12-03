import { mkdirSync } from 'fs';
import { dirname } from 'path';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { PokemonModule } from './pokemon/pokemon.module';
import { UsersModule } from './users/users.module';

const databasePath = process.env.DATABASE_PATH ?? 'data/pokedex.sqlite';
mkdirSync(dirname(databasePath), { recursive: true });

/**
 * Root module. The database is a single SQLite file (via sql.js, which needs no
 * native build step). To use Postgres/MySQL later, only this TypeOrmModule config changes.
 * NOTE: `synchronize: true` creates tables automatically - fine for this assignment,
 * but a production app should use migrations instead.
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqljs',
      location: databasePath,
      autoSave: true,
      autoLoadEntities: true,
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    PokemonModule,
  ],
})
export class AppModule {}
