import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import sqlite3 from 'sqlite3';
import { AppModule } from './../src/app.module.js';
import { initdb } from './../src/initdb.js';

const DB_PATH = './database.db';
const MISSING_EMAIL = 'wasdwasdwasd@gmail.wasdwasd';
const MISSING_EVENT_ID = 676767;

function dbRun(sql: string, params: unknown[] = []): Promise<number> {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(DB_PATH, (openErr) => {
            if (openErr) {
                reject(openErr);
                return;
            }

            db.run(sql, params, function (err) {
                const lastID = this?.lastID;
                db.close(() => (err ? reject(err) : resolve(lastID)));
            });
        });
    });
}

function dbGet<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(DB_PATH, (openErr) => {
            if (openErr) {
                reject(openErr);
                return;
            }

            db.get<T | undefined>(sql, params, (err, row) => {
                db.close(() => (err ? reject(err) : resolve(row)));
            });
        });
    });
}

describe('ticket', () => {
    let app: INestApplication<App>;
    let userId: number;
    let eventId: number;

    beforeAll(async () => {
        await initdb();
    });

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        const email = `scenario-${Date.now()}-${Math.random()}@example.com`;
        userId = await dbRun(
            `INSERT INTO users (email, password) VALUES (?, ?)`,
            [email, 'secret'],
        );
        eventId = await dbRun(
            `INSERT INTO event (organizer_id, event_name) VALUES (?, ?)`,
            [null, 'Scenario Event'],
        );
    });

    afterEach(async () => {
        await app.close();
    });

    describe('insert ticket', () => {
        it('create new ticket', async () => {
            const before = await dbGet<{ count: number }>(
                `SELECT COUNT(*) AS count FROM ticket`,
            );

            const response = await request(app.getHttpServer())
                .post('/ticket')
                .query({ user_id: userId, event_id: eventId })
                .expect(201);

            expect(response.body).toMatchObject({
                event_id: eventId,
                user_id: userId,
            });
            expect(response.body.id).toEqual(expect.any(Number));

            const stored = await dbGet<{
                id: number;
                event_id: number;
                user_id: number;
            }>(`SELECT id, event_id, user_id FROM ticket WHERE id = ?`, [
                response.body.id,
            ]);
            expect(stored).toEqual({
                id: response.body.id,
                event_id: eventId,
                user_id: userId,
            });

            const after = await dbGet<{ count: number }>(
                `SELECT COUNT(*) AS count FROM ticket`,
            );
            expect(after!.count).toBe(before!.count + 1);
        });
    });

    describe("event doesn't exist", () => {
        it('rejects ticket for an event that does not exist', async () => {
            const before = await dbGet<{ count: number }>(
                `SELECT COUNT(*) AS count FROM ticket`,
            );

            await request(app.getHttpServer())
                .post('/ticket')
                .query({ user_id: userId, event_id: MISSING_EVENT_ID })
                .expect(400);

            const after = await dbGet<{ count: number }>(
                `SELECT COUNT(*) AS count FROM ticket`,
            );
            expect(after!.count).toBe(before!.count);
        });
    });

    describe('email not found', () => {
        it('returns 404 for email not founc', async () => {
            const response = await request(app.getHttpServer())
                .get('/user')
                .query({ email: MISSING_EMAIL })
                .expect(404);

            expect(response.body).toMatchObject({ statusCode: 404 });
        });

        it('email good', async () => {
            const user = await dbGet<{ email: string }>(
                `SELECT email FROM users WHERE id = ?`,
                [userId],
            );

            await request(app.getHttpServer())
                .get('/user')
                .query({ email: user!.email })
                .expect(200);
        });
    });

    describe('insert organizer', () => {
        it('reject organizer if no admin pass', async () => {
            const before = await dbGet<{ count: number }>(
                `SELECT COUNT(*) AS count FROM organizer`,
            );

            await request(app.getHttpServer())
                .post('/organizer')
                .query({ organizer_name: 'Unauthorized Org' })
                .expect(403);

            const after = await dbGet<{ count: number }>(
                `SELECT COUNT(*) AS count FROM organizer`,
            );
            expect(after!.count).toBe(before!.count);
        });
    });
});
