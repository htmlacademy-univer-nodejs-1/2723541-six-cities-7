import type { CreateUserDto } from './dto/create-user.dto.js';
import type { DocumentType } from '@typegoose/typegoose';
import type { UserEntity } from './user.entity.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import type { DocumentExists } from '../../types/index.js';

export interface UserService extends DocumentExists {
  create(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>>;
  findById(id: string): Promise<DocumentType<UserEntity> | null>;
  findByEmail(email: string): Promise<DocumentType<UserEntity> | null>;
  findOrCreate(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>>;
  updateById(userId: string, dto: UpdateUserDto): Promise<DocumentType<UserEntity> | null>;
}
