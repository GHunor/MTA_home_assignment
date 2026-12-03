import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

/** Set JWT_SECRET in the environment for any real deployment. */
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-only-secret-change-me';

@Module({
  imports: [UsersModule, JwtModule.register({ secret: JWT_SECRET, signOptions: { expiresIn: '7d' } })],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  // Exported so other modules can use @UseGuards(JwtAuthGuard).
  exports: [JwtModule, UsersModule, JwtAuthGuard],
})
export class AuthModule {}
