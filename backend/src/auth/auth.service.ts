import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(this.config.get('GOOGLE_CLIENT_ID'));
  }

  async loginAsGuest() {
    const user = await this.usersService.createGuest();
    return this.buildSession(user);
  }

  async loginWithGoogle(idToken: string) {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    if (!clientId) {
      throw new UnauthorizedException(
        'Google login is not configured on this server. Set GOOGLE_CLIENT_ID to enable it.',
      );
    }

    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) {
      throw new UnauthorizedException('Could not verify Google account');
    }

    const user = await this.usersService.findOrCreateGoogleUser({
      email: payload.email,
      name: payload.name ?? payload.email,
      avatarUrl: payload.picture,
    });
    return this.buildSession(user);
  }

  async me(userId: string) {
    return this.usersService.findById(userId);
  }

  private async buildSession(user: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
    provider: string;
  }) {
    const token = await this.jwtService.signAsync({
      sub: user.id,
      name: user.name,
      email: user.email,
      provider: user.provider,
    });
    return { token, user };
  }
}
