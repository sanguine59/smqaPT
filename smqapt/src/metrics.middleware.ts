import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import {
    httpRequestDuration,
    httpRequestsInFlight,
    httpRequestsTotal,
} from './metrics.js';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction): void {
        const stopTimer = httpRequestDuration.startTimer();
        httpRequestsInFlight.inc();

        res.on('finish', () => {
            const route: string = req.route?.path ?? 'unmatched';
            const labels = {
                method: req.method,
                route,
                status: String(res.statusCode),
            };

            stopTimer(labels);
            httpRequestsTotal.inc(labels);
            httpRequestsInFlight.dec();
        });

        next();
    }
}
