import { Transform } from 'class-transformer';
import { trimText } from '../../../helpers/common.js';
import { RATING_LIMITS } from '../../offer/offer.constant.js';
import { COMMENT_LENGTH } from '../comment.constant.js';
import {
  IsInt,
  IsMongoId,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { CreateCommentValidationMessage } from './create-comment.messages.js';

export class CreateCommentDto {
  @Transform(trimText)
  @IsString({ message: CreateCommentValidationMessage.text.invalidFormat })
  @MinLength(COMMENT_LENGTH.min, { message: CreateCommentValidationMessage.text.minLength })
  @MaxLength(COMMENT_LENGTH.max, { message: CreateCommentValidationMessage.text.maxLength })
  public text: string;

  @IsInt({ message: CreateCommentValidationMessage.rating.invalidFormat })
  @Min(RATING_LIMITS.min, { message: CreateCommentValidationMessage.rating.minValue })
  @Max(RATING_LIMITS.max, { message: CreateCommentValidationMessage.rating.maxValue })
  public rating: number;

  @IsMongoId({ message: CreateCommentValidationMessage.offerId.invalidId })
  public offerId: string;

  public userId: string;
}
