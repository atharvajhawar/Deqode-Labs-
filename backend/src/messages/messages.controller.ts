import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateMessageDto } from './dto/message.dto';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  async create(@Request() req, @Body() createMessageDto: CreateMessageDto) {
    return this.messagesService.create(
      createMessageDto.threadId,
      req.user.userId,
      createMessageDto,
    );
  }

  @Get('thread/:threadId')
  async findByThread(
    @Request() req,
    @Param('threadId') threadId: string,
  ) {
    return this.messagesService.findByThread(threadId, req.user.userId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.messagesService.findOne(id, req.user.userId);
  }

  @Post('stream')
  @Sse()
  streamMessage(
    @Body() createMessageDto: CreateMessageDto,
    @Request() req,
  ): Observable<MessageEvent> {
    return this.messagesService.streamMessage(
      createMessageDto.threadId,
      req.user.userId,
      createMessageDto.content,
    );
  }
}
