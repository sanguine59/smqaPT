import { Injectable } from '@nestjs/common';
import sqlite3 from 'sqlite3';

export interface User {
    id: number;
    email: string;
}

export interface Ticket {
    id: number;
    event_id: number;
    user_id: number;
}

@Injectable()
export class AppService {
    getHello(): string {
        return 'Hello World!';
    }

    findUser(email: string): Promise<User | undefined> {
        return new Promise((resolve, reject) => {
            const db = new sqlite3.Database('./database.db', (openErr) => {
                if (openErr) {
                    reject(openErr);
                    return;
                }

                db.get<User | undefined>(
                    `SELECT id, email FROM users WHERE email = ?`,
                    [email],
                    (err, row) => {
                        db.close((closeErr) =>
                            err || closeErr
                                ? reject(err ?? closeErr)
                                : resolve(row),
                        );
                    },
                );
            });
        });
    }

    findEvent(id: number): Promise<{ id: number } | undefined> {
        return new Promise((resolve, reject) => {
            const db = new sqlite3.Database('./database.db', (openErr) => {
                if (openErr) {
                    reject(openErr);
                    return;
                }

                db.get<{ id: number } | undefined>(
                    `SELECT id FROM event WHERE id = ?`,
                    [id],
                    (err, row) => {
                        db.close((closeErr) =>
                            err || closeErr
                                ? reject(err ?? closeErr)
                                : resolve(row),
                        );
                    },
                );
            });
        });
    }

    insertTicket(user_id: number, event_id: number): Promise<Ticket> {
        return new Promise((resolve, reject) => {
            const db = new sqlite3.Database('./database.db', (openErr) => {
                if (openErr) {
                    reject(openErr);
                    return;
                }

                db.run(
                    `INSERT INTO ticket (event_id, user_id) VALUES (?, ?)`,
                    [event_id, user_id],
                    function (err) {
                        const id = this?.lastID;
                        db.close((closeErr) =>
                            err || closeErr
                                ? reject(err ?? closeErr)
                                : resolve({ id, event_id, user_id }),
                        );
                    },
                );
            });
        });
    }

    insertOrganizer(organizer_name: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const db = new sqlite3.Database('./database.db', (openErr) => {
                if (openErr) {
                    reject(openErr);
                    return;
                }

                db.run(
                    `INSERT INTO organizer (organizer_name) VALUES (?)`,
                    [organizer_name],
                    (err) => {
                        db.close((closeErr) =>
                            err || closeErr
                                ? reject(err ?? closeErr)
                                : resolve(),
                        );
                    },
                );
            });
        });
    }
}
