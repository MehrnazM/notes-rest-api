const noteDb = process.env.NOTE_DB;
const noteUser = process.env.NOTE_USER;
const notePassword = process.env.NOTE_PASSWORD;

console.log('INITIALIZING: Notebooks DB User');

db = db.getSiblingDB(noteDb);

db.createUser(
    {
        user: noteUser,
        pwd: notePassword,
        roles: [
            {
                role: 'readWrite',
                db: noteDb,
            }
        ]
    }
)