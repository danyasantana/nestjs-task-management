import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, tap, throwError } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType<'http' | 'graphql'>() !== 'http') {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest<{
      method?: string;
      originalUrl?: string;
      url?: string;
      user?: { id?: string };
    }>();
    const res = context.switchToHttp().getResponse<{ statusCode?: number }>();
    const method = req.method || 'UNKNOWN';
    const url = req.originalUrl || req.url || '';
    const userId = req.user?.id ? ` user=${req.user.id}` : '';
    const started = Date.now();

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - started;
        this.logger.log(`${method} ${url} ${res.statusCode ?? 200}${userId} ${ms}ms`);
      }),
      catchError((err: unknown) => {
        const ms = Date.now() - started;
        const status =
          err && typeof err === 'object' && 'status' in err
            ? (err as { status?: unknown }).status
            : undefined;
        const message =
          err && typeof err === 'object' && 'message' in err
            ? (err as { message?: unknown }).message
            : err;
        this.logger.error(
          `${method} ${url} ${status ?? 'error'}${userId} ${ms}ms - ${String(message)}`,
        );
        return throwError(() => err);
      }),
    );
  }
}
