import { IsEmail, IsString, MinLength } from 'class-validator';
import type { LoginDto as SharedLoginDto } from '@tms/shared';

export class LoginDto implements SharedLoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  password!: string;
}
