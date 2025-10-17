import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsDateString,
  IsBoolean,
  MaxLength,
  Length,
  Matches,
} from 'class-validator';

export class CreateClientDto {
  @ApiPropertyOptional({ type: String, maxLength: 50, example: 'jdoe' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  userName?: string;

  @ApiProperty({
    type: String,
    minLength: 6,
    maxLength: 20,
    example: '12345678',
  })
  @IsString()
  @Length(6, 20)
  dni: string;

  @ApiProperty({ type: String, maxLength: 100, example: 'John' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ type: String, maxLength: 100, example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  lastName!: string;

  // ISO 8601 date string (e.g. "2000-01-01")
  @ApiProperty({ type: String, format: 'date', example: '2000-01-01' })
  @IsDateString()
  fechaNacimiento!: string;

  @ApiProperty({ type: String, maxLength: 200, example: 'Ciudad de México' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  lugarNacimiento!: string;

  @ApiPropertyOptional({
    type: String,
    format: 'email',
    maxLength: 200,
    example: 'user@example.com',
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(200)
  email?: string;

  @ApiPropertyOptional({
    type: String,
    example: '+1 555-1234',
    pattern: '^[0-9+\\-\\s()]{7,20}$',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\-\s()]{7,20}$/, {
    message: 'telefono must be a valid phone number',
  })
  telefono?: string;

  @ApiPropertyOptional({ type: Boolean, example: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
