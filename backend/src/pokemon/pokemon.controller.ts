import { Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthUser, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ListCaughtDto } from './dto/list-caught.dto';
import { CaughtPokemonView, PokemonService } from './pokemon.service';

/** All routes here require a logged-in user (JwtAuthGuard). */
@ApiTags('pokemon')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('pokemon')
export class PokemonController {
  constructor(private readonly pokemon: PokemonService) {}

  @Get('caught')
  listCaught(@CurrentUser() user: AuthUser, @Query() query: ListCaughtDto): Promise<CaughtPokemonView[]> {
    return this.pokemon.listCaught(user.id, query);
  }

  @Post(':id/catch')
  catch(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number): Promise<CaughtPokemonView> {
    return this.pokemon.catch(user.id, id);
  }

  @Delete(':id/catch')
  @HttpCode(204)
  async release(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.pokemon.release(user.id, id);
  }
}
