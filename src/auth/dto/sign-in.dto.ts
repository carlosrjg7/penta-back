import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class AuthSignInDto {
  @ApiProperty({
    example: 'johndoe',
    description: 'Nombre de usuario único del sistema',
  })
  @IsString({ message: 'El nombre de usuario debe ser una cadena de texto.' })
  username!: string;

  @ApiProperty({
    example: 'strongPassword',
    description: 'Contraseña del usuario (mínimo 6 caracteres)',
    minLength: 6,
    writeOnly: true, // Oculta en Swagger los valores de salida
  })
  @IsString({ message: 'La contraseña debe ser una cadena de texto.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  password!: string;
}
