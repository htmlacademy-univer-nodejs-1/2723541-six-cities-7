import { Expose, Transform } from 'class-transformer';
import { DEFAULT_AVATAR_FILE_NAME } from '../user.constant.js';
import { UserType } from '../../../types/index.js';

export class UserRdo {
  @Expose()
  public id: string;

  @Expose()
  public name: string;

  @Expose()
  public email: string;

  @Expose()
  @Transform(({ value }) => value || DEFAULT_AVATAR_FILE_NAME, { toClassOnly: true })
  public avatar: string;

  @Expose()
  public type: UserType;
}
