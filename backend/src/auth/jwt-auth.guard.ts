import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

/** Shape of the user attached to the request by the guard. */
export interface AuthUser {
  id: number;
  username: string;
}

/** Shape of the data stored inside the JWT. */
export interface JwtPayload {
  sub: number;
  tv: number;
}

/**
 * Protects a route: requires `Authorization: Bearer <token>` with a valid,
 * non-revoked token. On success, `request.user` is set to the logged-in user.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header: string | undefined = request.headers?.authorization;
    const [scheme, token] = header ? header.split(' ') : [];
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const user = await this.users.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.tv) {
      throw new UnauthorizedException('Session is no longer valid');
    }

    request.user = { id: user.id, username: user.username } as AuthUser;
    return true;
  }
}
