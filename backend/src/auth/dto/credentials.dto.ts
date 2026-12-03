import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

/** Body used by both register and login. */
export class CredentialsDto {
  @ApiProperty({ example: 'ash_ketchum', description: '3-30 letters, numbers or underscores' })
  @IsString()
  @Length(3, 30)
  @Matches(/^[a-zA-Z0-9_]+$/, { message: 'username may only contain letters, numbers and underscores' })
  username!: string;

  @ApiProperty({ example: 'pikachu123', description: '6-72 characters' })
  @IsString()
  @Length(6, 72)
  password!: string;
}
