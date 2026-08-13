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

// In production the frontend (Vercel) and backend (Render) live on different
// domains, so the auth cookie is cross-site from the browser's point of view.
// That requires SameSite=None + Secure, or the browser silently drops it.
// Locally, both run on http://localhost, so Lax + non-secure is correct
// (SameSite=None without Secure is rejected by browsers over plain http).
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
    return { user };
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
    return { user };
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
