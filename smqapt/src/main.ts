import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { initdb } from './initdb.js';

async function bootstrap() {
    await initdb();
    const app = await NestFactory.create(AppModule);
    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
