import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsBoolean,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStoreDto {
  @ApiProperty({ example: 'Tienda Central' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Av. Principal 123' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'Lima' })
  @IsString()
  @IsNotEmpty()
  departamento: string;

  @ApiProperty({ example: 'Lima' })
  @IsString()
  @IsNotEmpty()
  provincia: string;

  @ApiProperty({ example: 'Miraflores' })
  @IsString()
  @IsNotEmpty()
  distrito: string;

  @ApiProperty({
    example: '+51 912 345 678',
    pattern: '^[0-9+\\s\\-()]{7,20}$',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9+\s\-()]{7,20}$/, { message: 'telefono inválido' })
  telefono: string;

  @ApiPropertyOptional({ example: 'correo@ejemplo.com' })
  @IsEmail({}, { message: 'correo inválido' })
  @IsOptional()
  correo?: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  active?: boolean;
}
