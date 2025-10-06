import { IsString, IsOptional, IsEnum, IsObject } from 'class-validator';
import { ReportFormat } from '@prisma/client';

export class CreateReportDto {
  @IsString()
  threadId: string;

  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsEnum(ReportFormat)
  @IsOptional()
  format?: ReportFormat;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
