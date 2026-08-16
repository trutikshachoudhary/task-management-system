import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { GoogleLoginDto } from './dto/google-login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

const isProd = process.env.NODE_ENV === 'production';

// Cookie auth still works locally (same-site across ports), and we keep
// setting it in production too since it costs nothing — but in production
// (frontend and backend on different domains) many browsers now block or
// restrict cross-site cookies by default (Safari ITP, Chrome's third-party
// cookie phase-out, Firefox ETP), regardless of SameSite/Secure being set
// correctly. So the cookie is a nice-to-have, not something the app can
// depend on cross-domain. The response body also returns the token, and the
// frontend sends it back as an Authorization: Bearer header — that path
// works everywhere, since it isn't subject to any cookie policy at all.
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: isProd ? ('none' as const) : ('lax' as const),
  secure: isProd,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('guest')
  async guest(@Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.authService.loginAsGuest();
    res.cookie('access_token', token, COOKIE_OPTIONS);
    return { user, token };
  }

  @Post('google')
  async google(
    @Body() dto: GoogleLoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, user } = await this.authService.loginWithGoogle(
      dto.idToken,
    );
    res.cookie('access_token', token, COOKIE_OPTIONS);
    return { user, token };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', COOKIE_OPTIONS);
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: Request) {
    const userId = (req as any).user.sub;
    return this.authService.me(userId);
  }
}