import  sqlite3  from "sqlite3";

export function initdb(): Promise<void> {

    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database('./database.db', (err) => {
            if (err) {
                console.error(err.message)
                reject(err)
            }
        });

        db.exec(
            `
            CREATE TABLE IF NOT EXISTS users
            (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL
            );

            CREATE TABLE IF NOT EXISTS event
            (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                organizer_id INTEGER NULL,
                event_name VARCHAR(255) NOT NULL,
                FOREIGN KEY (organizer_id) REFERENCES organizer(id)
            );
            
            CREATE TABLE IF NOT EXISTS ticket
            (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_id INTEGER NULL,
                user_id INTEGER NULL,
                FOREIGN KEY (event_id) REFERENCES event(id),
                FOREIGN KEY (user_id) REFERENCES users(id)
            );

            CREATE TABLE IF NOT EXISTS organizer
            (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                organizer_name VARCHAR(255) NOT NULL
            );
            `
            ,
            (e) => {
                db.close(() => (e ? reject(e) : resolve()));
            }
        )

        db.close()
    })

    
}
