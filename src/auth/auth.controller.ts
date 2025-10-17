import { Controller, HttpCode, HttpStatus, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthSignInDto } from './dto/sign-in.dto';
import { Public } from './../public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async signIn(@Body() { username, password }: AuthSignInDto) {
    return await this.authService.signIn(
      username as string,
      password as string,
    );
  }
}
