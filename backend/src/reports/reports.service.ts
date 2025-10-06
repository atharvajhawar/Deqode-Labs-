import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { ThreadsService } from '../threads/threads.service';
import { CreateReportDto } from './dto/report.dto';
import { ReportFormat } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(
    private prisma: PrismaService,
    private threadsService: ThreadsService,
  ) {}

  async create(createReportDto: CreateReportDto, userId: string) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(
      createReportDto.threadId,
      userId,
    );
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    return this.prisma.report.create({
      data: {
        threadId: createReportDto.threadId,
        title: createReportDto.title,
        content: createReportDto.content,
        format: createReportDto.format || ReportFormat.MARKDOWN,
        metadata: createReportDto.metadata || {},
      },
    });
  }

  async findByThread(threadId: string, userId: string) {
    // Verify thread ownership
    const hasAccess = await this.threadsService.verifyThreadOwnership(threadId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this thread');
    }

    return this.prisma.report.findMany({
      where: { threadId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        thread: {
          select: { userId: true, title: true },
        },
      },
    });

    if (!report) {
      throw new NotFoundException(`Report with ID ${id} not found`);
    }

    if (report.thread.userId !== userId) {
      throw new ForbiddenException('Access denied to this report');
    }

    return report;
  }

  async remove(id: string, userId: string) {
    // Verify ownership
    await this.findOne(id, userId);

    return this.prisma.report.delete({
      where: { id },
    });
  }

  async generateFromThread(
    threadId: string,
    userId: string,
    createReportDto: CreateReportDto,
  ) {
    // Verify thread ownership
    const thread = await this.threadsService.findOne(threadId, userId);

    // Get all messages
    const messages = await this.prisma.message.findMany({
      where: { threadId },
      orderBy: { createdAt: 'asc' },
    });

    // Get all sources
    const sources = await this.prisma.source.findMany({
      where: { threadId },
      orderBy: { createdAt: 'desc' },
    });

    // Build citations map
    const citationsMap = new Map<string, number>();
    sources.forEach((source, index) => {
      citationsMap.set(source.url, index + 1);
    });

    // Generate report content
    const content = this.buildReportContent(
      thread,
      messages,
      sources,
      citationsMap,
      createReportDto.format || ReportFormat.MARKDOWN,
    );

    // Create report
    return this.prisma.report.create({
      data: {
        threadId,
        title: createReportDto.title || `${thread.title} - Research Report`,
        content,
        format: createReportDto.format || ReportFormat.MARKDOWN,
        metadata: {
          messageCount: messages.length,
          sourceCount: sources.length,
          generatedAt: new Date().toISOString(),
        },
      },
    });
  }

  private buildReportContent(
    thread: any,
    messages: any[],
    sources: any[],
    citationsMap: Map<string, number>,
    format: ReportFormat,
  ): string {
    if (format === 'HTML') {
      return this.buildHTMLReport(thread, messages, sources, citationsMap);
    }
    // Default to Markdown
    return this.buildMarkdownReport(thread, messages, sources, citationsMap);
  }

  private buildMarkdownReport(
    thread: any,
    messages: any[],
    sources: any[],
    citationsMap: Map<string, number>,
  ): string {
    let markdown = `# ${thread.title}\n\n`;

    if (thread.description) {
      markdown += `${thread.description}\n\n`;
    }

    markdown += `**Generated:** ${new Date().toLocaleDateString()}\n\n`;
    markdown += `---\n\n`;

    // Add conversation summary
    markdown += `## Research Conversation\n\n`;

    const assistantMessages = messages.filter(m => m.role === 'ASSISTANT');
    if (assistantMessages.length > 0) {
      const lastMessage = assistantMessages[assistantMessages.length - 1];
      markdown += `${lastMessage.content}\n\n`;
    }

    // Add all Q&A
    markdown += `## Detailed Analysis\n\n`;
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      if (msg.role === 'USER') {
        markdown += `### Question ${Math.floor(i / 2) + 1}\n\n`;
        markdown += `${msg.content}\n\n`;
      } else if (msg.role === 'ASSISTANT') {
        markdown += `**Answer:**\n\n`;
        markdown += `${msg.content}\n\n`;

        // Add thinking if available
        if (msg.metadata?.thinking) {
          markdown += `<details>\n<summary>Reasoning Process</summary>\n\n`;
          markdown += `${msg.metadata.thinking}\n\n`;
          markdown += `</details>\n\n`;
        }
      }
    }

    // Add sources section
    if (sources.length > 0) {
      markdown += `## Sources\n\n`;
      sources.forEach((source, index) => {
        markdown += `[${index + 1}] **${source.title || 'Untitled'}**\n`;
        markdown += `   - URL: ${source.url}\n`;
        if (source.description) {
          markdown += `   - ${source.description}\n`;
        }
        markdown += `\n`;
      });
    }

    markdown += `---\n\n`;
    markdown += `*This report was generated by the Deep Finance Research Chatbot*\n`;

    return markdown;
  }

  private buildHTMLReport(
    thread: any,
    messages: any[],
    sources: any[],
    citationsMap: Map<string, number>,
  ): string {
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${thread.title}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            max-width: 900px;
            margin: 0 auto;
            padding: 40px 20px;
            line-height: 1.6;
            color: #333;
        }
        h1 { color: #1a1a1a; border-bottom: 3px solid #007bff; padding-bottom: 10px; }
        h2 { color: #2c3e50; margin-top: 30px; }
        h3 { color: #34495e; }
        .meta { color: #666; font-size: 0.9em; }
        .message { margin: 20px 0; }
        .question { background: #f8f9fa; padding: 15px; border-left: 4px solid #007bff; }
        .answer { background: #fff; padding: 15px; border-left: 4px solid #28a745; }
        .sources { margin-top: 40px; }
        .source-item { margin: 15px 0; padding: 10px; background: #f8f9fa; border-radius: 5px; }
        .source-item a { color: #007bff; text-decoration: none; }
        .source-item a:hover { text-decoration: underline; }
        .footer { margin-top: 40px; text-align: center; color: #999; font-size: 0.9em; border-top: 1px solid #ddd; padding-top: 20px; }
        details { margin: 10px 0; }
        summary { cursor: pointer; color: #007bff; font-weight: bold; }
    </style>
</head>
<body>
    <h1>${thread.title}</h1>
    ${thread.description ? `<p class="meta">${thread.description}</p>` : ''}
    <p class="meta"><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
    <hr>
`;

    // Add messages
    html += `<h2>Research Analysis</h2>`;
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      if (msg.role === 'USER') {
        html += `<div class="message question">
            <h3>Question ${Math.floor(i / 2) + 1}</h3>
            <p>${this.escapeHtml(msg.content)}</p>
        </div>`;
      } else if (msg.role === 'ASSISTANT') {
        html += `<div class="message answer">
            <p>${this.escapeHtml(msg.content).replace(/\n/g, '<br>')}</p>`;
        if (msg.metadata?.thinking) {
          html += `<details>
            <summary>Reasoning Process</summary>
            <p>${this.escapeHtml(msg.metadata.thinking).replace(/\n/g, '<br>')}</p>
          </details>`;
        }
        html += `</div>`;
      }
    }

    // Add sources
    if (sources.length > 0) {
      html += `<div class="sources">
        <h2>Sources</h2>`;
      sources.forEach((source, index) => {
        html += `<div class="source-item">
          <strong>[${index + 1}]</strong> <a href="${source.url}" target="_blank">${this.escapeHtml(source.title || 'Untitled')}</a>
          ${source.description ? `<p>${this.escapeHtml(source.description)}</p>` : ''}
        </div>`;
      });
      html += `</div>`;
    }

    html += `
    <div class="footer">
        <p><em>This report was generated by the Deep Finance Research Chatbot</em></p>
    </div>
</body>
</html>`;

    return html;
  }

  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }
}
