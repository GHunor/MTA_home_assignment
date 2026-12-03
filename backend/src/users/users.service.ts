import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

/** Database access for users. */
@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  findById(id: number): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByUsername(username: string): Promise<User | null> {
    return this.repo.findOne({ where: { username } });
  }

  create(username: string, passwordHash: string): Promise<User> {
    return this.repo.save(this.repo.create({ username, passwordHash }));
  }

  /** Invalidates every token issued so far for this user (used by logout). */
  async revokeTokens(id: number): Promise<void> {
    await this.repo.increment({ id }, 'tokenVersion', 1);
  }
}
