import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SourcesService } from './sources.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateSourceDto } from './dto/source.dto';

@Controller('sources')
@UseGuards(JwtAuthGuard)
export class SourcesController {
  constructor(private readonly sourcesService: SourcesService) {}

  @Post()
  async create(@Request() req, @Body() createSourceDto: CreateSourceDto) {
    return this.sourcesService.create(createSourceDto, req.user.userId);
  }

  @Get('thread/:threadId')
  async findByThread(
    @Request() req,
    @Param('threadId') threadId: string,
  ) {
    return this.sourcesService.findByThread(threadId, req.user.userId);
  }

  @Get('thread/:threadId/deduplicated')
  async findDeduplicatedByThread(
    @Request() req,
    @Param('threadId') threadId: string,
  ) {
    return this.sourcesService.findDeduplicatedByThread(threadId, req.user.userId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.sourcesService.findOne(id, req.user.userId);
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    return this.sourcesService.remove(id, req.user.userId);
  }
}
