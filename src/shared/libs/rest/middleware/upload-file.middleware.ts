import { NextFunction, Request, Response } from 'express';
import multer, { diskStorage } from 'multer';
import { extension } from 'mime-types';
import { nanoid } from 'nanoid';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'];

export class UploadFileMiddleware implements Middleware {
  constructor(
    private uploadDirectory: string,
    private fieldName: string,
  ) {}

  public execute(req: Request, res: Response, next: NextFunction): void {
    const storage = diskStorage({
      destination: this.uploadDirectory,
      filename: (_req, file, callback) => {
        const fileExtension = extension(file.mimetype);

        if (!fileExtension) {
          callback(
            new HttpError(
              StatusCodes.BAD_REQUEST,
              `Cannot determine extension for MIME type ${file.mimetype}`,
              'UploadFileMiddleware',
            ),
            '',
          );
          return;
        }

        callback(null, `${nanoid()}.${fileExtension}`);
      },
    });

    const uploadSingleFileMiddleware = multer({
      storage,
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
          callback(new HttpError(
            StatusCodes.BAD_REQUEST,
            'Only JPEG and PNG images are allowed',
            'UploadFileMiddleware',
          ));
          return;
        }

        callback(null, true);
      },
    }).single(this.fieldName);

    uploadSingleFileMiddleware(req, res, next);
  }
}
