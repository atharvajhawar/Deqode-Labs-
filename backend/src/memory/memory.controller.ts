import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { MemoryService } from './memory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateMemoryDto, SearchMemoryDto } from './dto/memory.dto';

@Controller('memory')
@UseGuards(JwtAuthGuard)
export class MemoryController {
  constructor(private readonly memoryService: MemoryService) {}

  @Post()
  async create(@Request() req, @Body() createMemoryDto: CreateMemoryDto) {
    return this.memoryService.create(req.user.userId, createMemoryDto);
  }

  @Get()
  async findAll(
    @Request() req,
    @Query('type') type?: string,
    @Query('threadId') threadId?: string,
  ) {
    return this.memoryService.findAll(req.user.userId, type, threadId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.memoryService.findOne(id, req.user.userId);
  }

  @Post('search')
  async search(@Request() req, @Body() searchMemoryDto: SearchMemoryDto) {
    return this.memoryService.search(req.user.userId, searchMemoryDto);
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    return this.memoryService.remove(id, req.user.userId);
  }
}
