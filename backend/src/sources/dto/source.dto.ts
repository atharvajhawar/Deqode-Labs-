import { IsString, IsOptional, IsUrl, IsObject } from 'class-validator';

export class CreateSourceDto {
  @IsString()
  threadId: string;

  @IsUrl()
  url: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  snippet?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
