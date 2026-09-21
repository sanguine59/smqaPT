import sqlite3 from 'sqlite3';
import { initdb } from './initdb.ts';

const organizers = [[1, 'PGL']];

const users = [[1, 'SW@binud.ac.id', 'SW252SW252']];

const events = [
    [1, 1, 'BIFEsT?'],
    [2, 1, 'COMIFURO'],
];

const tickets = [
    [1, 1, 1],
    [2, 1, 2],
    [3, 2, 3],
];

export function seed(): Promise<void> {
    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database('./database.db', (err) => {
            if (err) {
                reject(err);
                return;
            }

            db.serialize(() => {
                for (const row of organizers) {
                    db.run(
                        'INSERT OR IGNORE INTO organizer (id, organizer_name) VALUES (?, ?)',
                        row,
                    );
                }
                for (const row of users) {
                    db.run(
                        'INSERT OR IGNORE INTO users (id, email, password) VALUES (?, ?, ?)',
                        row,
                    );
                }
                for (const row of events) {
                    db.run(
                        'INSERT OR IGNORE INTO event (id, organizer_id, event_name) VALUES (?, ?, ?)',
                        row,
                    );
                }
                for (const row of tickets) {
                    db.run(
                        'INSERT OR IGNORE INTO ticket (id, event_id, user_id) VALUES (?, ?, ?)',
                        row,
                    );
                }

                db.close((e) => (e ? reject(e) : resolve()));
            });
        });
    });
}

await initdb();
await seed();
console.log('seed done');
