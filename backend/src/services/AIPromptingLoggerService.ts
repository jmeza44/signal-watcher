import { FastifyBaseLogger } from 'fastify';
import { writeFile, appendFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';

export interface AIPromptRequest {
  prompt: string;
  model: string;
  provider: 'openai' | 'local' | 'mock';
  parameters?: Record<string, unknown>;
  context?: Record<string, unknown>;
}

export interface AIPromptResponse {
  content: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  model?: string;
  finishReason?: string;
}

export interface AIPromptHandler {
  name: string;
  version?: string;
  endpoint?: string;
}

export interface AIPromptFailure {
  error: {
    name: string;
    message: string;
    code?: string;
    type: string;
  };
  fallbackUsed: boolean;
  fallbackType?: 'mock' | 'cache' | 'default';
}

export interface AIPromptLogEntry {
  id: string;
  timestamp: Date;
  correlationId?: string;
  request: AIPromptRequest;
  handler: AIPromptHandler;
  response?: AIPromptResponse;
  failure?: AIPromptFailure;
  duration: number;
  success: boolean;
}

export class AIPromptingLoggerService {
  private readonly logFilePath: string;
  private readonly logsDir: string;

  constructor(private logger: FastifyBaseLogger) {
    this.logsDir = join(process.cwd(), 'logs');
    this.logFilePath = join(this.logsDir, 'PROMPT_LOG.md');
  }

  /**
   * Log a successful AI prompt interaction
   */
  async logPromptSuccess(entry: {
    id: string;
    correlationId?: string;
    request: AIPromptRequest;
    handler: AIPromptHandler;
    response: AIPromptResponse;
    duration: number;
  }): Promise<void> {
    const logEntry: AIPromptLogEntry = {
      ...entry,
      timestamp: new Date(),
      success: true,
    };

    await this.writeLogEntry(logEntry);
    this.logToConsole(logEntry);
  }

  /**
   * Log a failed AI prompt interaction
   */
  async logPromptFailure(entry: {
    id: string;
    correlationId?: string;
    request: AIPromptRequest;
    handler: AIPromptHandler;
    failure: AIPromptFailure;
    duration: number;
    response?: AIPromptResponse;
  }): Promise<void> {
    const logEntry: AIPromptLogEntry = {
      ...entry,
      timestamp: new Date(),
      success: false,
    };

    await this.writeLogEntry(logEntry);
    this.logToConsole(logEntry);
  }

  /**
   * Initialize the log file with headers if it doesn't exist
   */
  private async ensureLogFile(): Promise<void> {
    try {
      // Ensure logs directory exists
      if (!existsSync(this.logsDir)) {
        await mkdir(this.logsDir, { recursive: true });
      }

      // Create log file with headers if it doesn't exist
      if (!existsSync(this.logFilePath)) {
        const header = `# AI Prompting Log

This file contains a human-readable log of all AI model interactions.

---

`;
        await writeFile(this.logFilePath, header, 'utf8');
      }
    } catch (error) {
      this.logger.error({
        error: error instanceof Error ? {
          name: error.name,
          message: error.message
        } : 'Unknown error',
        logFilePath: this.logFilePath
      }, '[AIPromptingLoggerService] Failed to ensure log file exists');
    }
  }

  /**
   * Write log entry to the markdown file
   */
  private async writeLogEntry(entry: AIPromptLogEntry): Promise<void> {
    try {
      await this.ensureLogFile();

      const markdownEntry = this.formatAsMarkdown(entry);
      await appendFile(this.logFilePath, markdownEntry, 'utf8');

    } catch (error) {
      this.logger.error({
        entryId: entry.id,
        error: error instanceof Error ? {
          name: error.name,
          message: error.message
        } : 'Unknown error'
      }, '[AIPromptingLoggerService] Failed to write log entry to file');
    }
  }

  /**
   * Log to console using Fastify logger
   */
  private logToConsole(entry: AIPromptLogEntry): void {
    const logData = {
      id: entry.id,
      correlationId: entry.correlationId,
      timestamp: entry.timestamp.toISOString(),
      provider: entry.request.provider,
      model: entry.request.model,
      handler: entry.handler.name,
      duration: entry.duration,
      success: entry.success,
      ...(entry.response?.usage && { usage: entry.response.usage }),
      ...(entry.failure && {
        error: entry.failure.error,
        fallbackUsed: entry.failure.fallbackUsed,
        fallbackType: entry.failure.fallbackType
      })
    };

    if (entry.success) {
      this.logger.info(logData, '[AIPromptingLoggerService] AI prompt completed successfully');
    } else {
      this.logger.warn(logData, '[AIPromptingLoggerService] AI prompt failed');
    }
  }

  /**
   * Format log entry as markdown
   */
  private formatAsMarkdown(entry: AIPromptLogEntry): string {
    const timestamp = entry.timestamp.toISOString();
    const status = entry.success ? '✅ SUCCESS' : '❌ FAILURE';
    
    let markdown = `## ${status} - ${timestamp}\n\n`;
    
    // Basic Information
    markdown += `**Entry ID:** \`${entry.id}\`\n`;
    if (entry.correlationId) {
      markdown += `**Correlation ID:** \`${entry.correlationId}\`\n`;
    }
    markdown += `**Duration:** ${entry.duration}ms\n\n`;

    // Request Information
    markdown += `### 📤 Request\n\n`;
    markdown += `**Provider:** ${entry.request.provider}\n`;
    markdown += `**Model:** ${entry.request.model}\n`;
    if (entry.request.parameters && Object.keys(entry.request.parameters).length > 0) {
      markdown += `**Parameters:**\n\`\`\`json\n${JSON.stringify(entry.request.parameters, null, 2)}\n\`\`\`\n`;
    }
    if (entry.request.context && Object.keys(entry.request.context).length > 0) {
      markdown += `**Context:**\n\`\`\`json\n${JSON.stringify(entry.request.context, null, 2)}\n\`\`\`\n`;
    }
    markdown += `**Prompt:**\n\`\`\`\n${this.sanitizePrompt(entry.request.prompt)}\n\`\`\`\n\n`;

    // Handler Information
    markdown += `### 🔧 Handler\n\n`;
    markdown += `**Name:** ${entry.handler.name}\n`;
    if (entry.handler.version) {
      markdown += `**Version:** ${entry.handler.version}\n`;
    }
    if (entry.handler.endpoint) {
      markdown += `**Endpoint:** ${entry.handler.endpoint}\n`;
    }
    markdown += '\n';

    // Response or Failure Information
    if (entry.success && entry.response) {
      markdown += `### 📨 Response\n\n`;
      if (entry.response.model) {
        markdown += `**Model Used:** ${entry.response.model}\n`;
      }
      if (entry.response.finishReason) {
        markdown += `**Finish Reason:** ${entry.response.finishReason}\n`;
      }
      if (entry.response.usage) {
        markdown += `**Token Usage:**\n`;
        if (entry.response.usage.promptTokens) {
          markdown += `- Prompt: ${entry.response.usage.promptTokens}\n`;
        }
        if (entry.response.usage.completionTokens) {
          markdown += `- Completion: ${entry.response.usage.completionTokens}\n`;
        }
        if (entry.response.usage.totalTokens) {
          markdown += `- Total: ${entry.response.usage.totalTokens}\n`;
        }
      }
      markdown += `**Content:**\n\`\`\`\n${this.sanitizeContent(entry.response.content)}\n\`\`\`\n\n`;
    }

    if (!entry.success && entry.failure) {
      markdown += `### ❌ Failure\n\n`;
      markdown += `**Error Type:** ${entry.failure.error.type}\n`;
      markdown += `**Error Name:** ${entry.failure.error.name}\n`;
      markdown += `**Error Message:** ${entry.failure.error.message}\n`;
      if (entry.failure.error.code) {
        markdown += `**Error Code:** ${entry.failure.error.code}\n`;
      }
      markdown += `**Fallback Used:** ${entry.failure.fallbackUsed ? 'Yes' : 'No'}\n`;
      if (entry.failure.fallbackType) {
        markdown += `**Fallback Type:** ${entry.failure.fallbackType}\n`;
      }
      
      // Include response if fallback was used
      if (entry.failure.fallbackUsed && entry.response) {
        markdown += `**Fallback Response:**\n\`\`\`\n${this.sanitizeContent(entry.response.content)}\n\`\`\`\n`;
      }
      markdown += '\n';
    }

    markdown += '---\n\n';
    return markdown;
  }

  /**
   * Sanitize prompt content for logging (remove sensitive data, limit length)
   */
  private sanitizePrompt(prompt: string): string {
    // Limit length to prevent huge log files
    const maxLength = 2000;
    if (prompt.length > maxLength) {
      return prompt.substring(0, maxLength) + '\n... [truncated]';
    }
    return prompt;
  }

  /**
   * Sanitize response content for logging (limit length)
   */
  private sanitizeContent(content: string): string {
    // Limit length to prevent huge log files
    const maxLength = 1500;
    if (content.length > maxLength) {
      return content.substring(0, maxLength) + '\n... [truncated]';
    }
    return content;
  }

  /**
   * Generate a unique ID for log entries
   */
  generateEntryId(): string {
    return `ai_prompt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }
}
