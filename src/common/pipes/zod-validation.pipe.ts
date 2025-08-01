import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';

@Injectable()
export class ZodValidationPipe<T = unknown> implements PipeTransform {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    try {
      return this.schema.parse(value);
    } catch (error: unknown) {
      console.log('ZodValidationPipe error:', error);
      if (error instanceof ZodError) {
        const formattedErrors = this.formatZodErrors(error);
        throw new BadRequestException({
          message: 'Invalid or incomplete details sent',
          errors: formattedErrors,
        });
      }
      throw error;
    }
  }

  private formatZodErrors(
    error: ZodError,
  ): { field: string; message: string }[] {
    return error.issues.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));
  }
}
