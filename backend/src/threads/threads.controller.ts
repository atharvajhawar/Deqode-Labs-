import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ThreadsService } from './threads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateThreadDto, UpdateThreadDto } from './dto/thread.dto';

@Controller('threads')
@UseGuards(JwtAuthGuard)
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  @Post()
  async create(@Request() req, @Body() createThreadDto: CreateThreadDto) {
    return this.threadsService.create(req.user.userId, createThreadDto);
  }

  @Get()
  async findAll(
    @Request() req,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    const offsetNum = offset ? parseInt(offset, 10) : 0;
    return this.threadsService.findAllByUser(req.user.userId, limitNum, offsetNum);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.threadsService.findOne(id, req.user.userId);
  }

  @Put(':id')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateThreadDto: UpdateThreadDto,
  ) {
    return this.threadsService.update(id, req.user.userId, updateThreadDto);
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    return this.threadsService.remove(id, req.user.userId);
  }

  @Get(':id/messages')
  async getMessages(
    @Request() req,
    @Param('id') id: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 100;
    const offsetNum = offset ? parseInt(offset, 10) : 0;
    return this.threadsService.getMessages(id, req.user.userId, limitNum, offsetNum);
  }

  @Get(':id/sources')
  async getSources(@Request() req, @Param('id') id: string) {
    return this.threadsService.getSources(id, req.user.userId);
  }
}
