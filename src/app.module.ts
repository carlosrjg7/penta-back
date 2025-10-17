import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { StoresModule } from './stores/stores.module';
import { PrismaService } from './database/prisma.service';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard';

@Module({
  imports: [UsersModule, StoresModule, AuthModule, ClientsModule],
  providers: [
    PrismaService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
