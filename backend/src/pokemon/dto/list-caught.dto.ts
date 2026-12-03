import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export const SORT_FIELDS = ['caughtAt', 'name', 'pokemonId'] as const;
export type SortField = (typeof SORT_FIELDS)[number];

/** Query string for GET /pokemon/caught (all fields optional). */
export class ListCaughtDto {
  @ApiPropertyOptional({ description: 'Part of the name, e.g. "char"' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  search?: string;

  @ApiPropertyOptional({ description: 'Exact type name, e.g. "fire"' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  type?: string;

  @ApiPropertyOptional({ enum: [...SORT_FIELDS], default: 'caughtAt' })
  @IsOptional()
  @IsIn(SORT_FIELDS)
  sortBy: SortField = 'caughtAt';

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'desc';
}
