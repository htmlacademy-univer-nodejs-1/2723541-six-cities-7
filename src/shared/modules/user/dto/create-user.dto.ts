import { Transform } from 'class-transformer';
import { trimText } from '../../../helpers/common.js';
import {
  IsEnum,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { UserType } from '../../../types/user-type.enum.js';
import { CreateUserValidationMessage } from './create-user.messages.js';
import { LoginUserDto } from './login-user.dto.js';
import { USER_LIMITS } from '../user.constant.js';

export class CreateUserDto extends LoginUserDto {
  @Transform(trimText)
  @IsString({ message: CreateUserValidationMessage.name.invalidFormat })
  @MinLength(USER_LIMITS.name.min, { message: CreateUserValidationMessage.name.minLength })
  @MaxLength(USER_LIMITS.name.max, { message: CreateUserValidationMessage.name.maxLength })
  public name: string;

  @IsEnum(UserType, { message: CreateUserValidationMessage.type.invalid })
  public type: UserType;
}
