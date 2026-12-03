import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { CredentialsDto } from './dto/credentials.dto';

export interface AuthResult {
  accessToken: string;
  user: { id: number; username: string };
}

/** Registration, login and logout logic. */
@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register({ username, password }: CredentialsDto): Promise<AuthResult> {
    const name = username.trim().toLowerCase();
    if (await this.users.findByUsername(name)) {
      throw new ConflictException('That username is already taken');
    }
    const user = await this.users.create(name, await hash(password, 10));
    return this.buildResult(user);
  }

  async login({ username, password }: CredentialsDto): Promise<AuthResult> {
    const user = await this.users.findByUsername(username.trim().toLowerCase());
    // Same error for "no such user" and "wrong password" so usernames can't be probed.
    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong username or password');
    }
    return this.buildResult(user);
  }

  /** Revokes all tokens of the user, so the current token stops working immediately. */
  logout(userId: number): Promise<void> {
    return this.users.revokeTokens(userId);
  }

  private async buildResult(user: User): Promise<AuthResult> {
    const accessToken = await this.jwt.signAsync({ sub: user.id, tv: user.tokenVersion });
    return { accessToken, user: { id: user.id, username: user.username } };
  }
}
