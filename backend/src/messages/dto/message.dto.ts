import { IsString, IsOptional, IsBoolean, IsObject, MinLength } from 'class-validator';

export class CreateMessageDto {
  @IsString()
  threadId: string;

  @IsString()
  @MinLength(1)
  content: string;

  @IsBoolean()
  @IsOptional()
  stream?: boolean;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
