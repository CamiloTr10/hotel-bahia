import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

// Registro público: siempre crea huéspedes
export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
