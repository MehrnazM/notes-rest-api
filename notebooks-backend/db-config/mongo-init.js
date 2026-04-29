const notebookDb = process.env.NOTEBOOK_DB;
const notebookUser = process.env.NOTEBOOK_USER;
const notebookPassword = process.env.NOTEBOOK_PASSWORD;

console.log('INITIALIZING: Notebooks DB User');

db = db.getSiblingDB(notebookDb);

db.createUser(
    {
        user: notebookUser,
        pwd: notebookPassword,
        roles: [
            {
                role: 'readWrite',
                db: notebookDb,
            }
        ]
    }
)