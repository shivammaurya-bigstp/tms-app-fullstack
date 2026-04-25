import { IsEmail, IsString, MinLength } from 'class-validator';
import type { SignupDto as SharedSignupDto } from '@tms/shared';

export class SignupDto implements SharedSignupDto {
  @IsString()
  @MinLength(2)
  firmName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}
