import { Transform } from 'class-transformer';
import { trimText } from '../../../helpers/common.js';
import {
  IsEmail,
  IsEnum,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { UserType } from '../../../types/user-type.enum.js';
import { CreateUserValidationMessage } from './create-user.messages.js';

export class CreateUserDto {
  @Transform(trimText)
  @IsString({ message: CreateUserValidationMessage.name.invalidFormat })
  @MinLength(1, { message: CreateUserValidationMessage.name.minLength })
  @MaxLength(15, { message: CreateUserValidationMessage.name.maxLength })
  public name: string;

  @IsEmail({}, { message: CreateUserValidationMessage.email.invalidFormat })
  public email: string;

  @IsString({ message: CreateUserValidationMessage.password.invalidFormat })
  @MinLength(6, { message: CreateUserValidationMessage.password.minLength })
  @MaxLength(12, { message: CreateUserValidationMessage.password.maxLength })
  public password: string;

  @IsEnum(UserType, { message: CreateUserValidationMessage.type.invalid })
  public type: UserType;
}
