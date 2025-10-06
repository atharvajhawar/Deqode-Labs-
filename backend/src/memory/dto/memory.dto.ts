import { IsString, IsOptional, IsEnum, IsObject, IsNumber, Min, Max } from 'class-validator';
import { MemoryType } from '@prisma/client';

export class CreateMemoryDto {
  @IsString()
  @IsOptional()
  threadId?: string;

  @IsEnum(MemoryType)
  type: MemoryType;

  @IsString()
  content: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}

export class SearchMemoryDto {
  @IsString()
  query: string;

  @IsEnum(MemoryType)
  @IsOptional()
  type?: MemoryType;

  @IsString()
  @IsOptional()
  threadId?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(100)
  limit?: number;
}
