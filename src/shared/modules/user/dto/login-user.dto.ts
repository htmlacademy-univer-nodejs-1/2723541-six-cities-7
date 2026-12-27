import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { LoginUserValidationMessage } from './login-user.messages.js';
import { USER_LIMITS } from '../user.constant.js';

export class LoginUserDto {
  @IsEmail({}, { message: LoginUserValidationMessage.email.invalidFormat })
  public email: string;

  @IsString({ message: LoginUserValidationMessage.password.invalidFormat })
  @MinLength(USER_LIMITS.password.min, { message: LoginUserValidationMessage.password.minLength })
  @MaxLength(USER_LIMITS.password.max, { message: LoginUserValidationMessage.password.maxLength })
  public password: string;
}
