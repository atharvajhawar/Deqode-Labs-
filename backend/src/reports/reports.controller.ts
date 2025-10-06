import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Header,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateReportDto } from './dto/report.dto';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  async create(@Request() req, @Body() createReportDto: CreateReportDto) {
    return this.reportsService.create(createReportDto, req.user.userId);
  }

  @Get('thread/:threadId')
  async findByThread(
    @Request() req,
    @Param('threadId') threadId: string,
  ) {
    return this.reportsService.findByThread(threadId, req.user.userId);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    return this.reportsService.findOne(id, req.user.userId);
  }

  @Get(':id/download')
  async download(
    @Request() req,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const report = await this.reportsService.findOne(id, req.user.userId);

    let contentType = 'text/markdown';
    let extension = 'md';

    if (report.format === 'HTML') {
      contentType = 'text/html';
      extension = 'html';
    } else if (report.format === 'PDF') {
      contentType = 'application/pdf';
      extension = 'pdf';
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${report.title.replace(/[^a-z0-9]/gi, '_')}.${extension}"`,
    );

    return res.send(report.content);
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    return this.reportsService.remove(id, req.user.userId);
  }

  @Post('generate')
  async generate(@Request() req, @Body() createReportDto: CreateReportDto) {
    return this.reportsService.generateFromThread(
      createReportDto.threadId,
      req.user.userId,
      createReportDto,
    );
  }
}
