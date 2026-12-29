import { ClassSerializerInterceptor, LogLevel, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

function getLogLevels(): LogLevel[] {
  const raw = process.env.LOG_LEVEL || 'log,error,warn';
  const levels = raw
    .split(',')
    .map((level) => level.trim())
    .filter(Boolean) as LogLevel[];
  return levels.length > 0 ? levels : ['log', 'error', 'warn'];
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger: getLogLevels() });
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:4200';
  app.enableCors({ origin: corsOrigin });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(new Reflector()),
    new LoggingInterceptor(),
  );

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
