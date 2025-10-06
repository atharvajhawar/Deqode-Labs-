import { Module } from '@nestjs/common';
import { SourcesController } from './sources.controller';
import { SourcesService } from './sources.service';
import { PrismaModule } from '../common/prisma/prisma.module';
import { ThreadsModule } from '../threads/threads.module';

@Module({
  imports: [PrismaModule, ThreadsModule],
  controllers: [SourcesController],
  providers: [SourcesService],
  exports: [SourcesService],
})
export class SourcesModule {}
