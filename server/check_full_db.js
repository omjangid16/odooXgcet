const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'dayflow_db'
});

db.connect(err => {
    if (err) { console.error(err); return; }

    const queries = [
        'SELECT * FROM roles',
        'SELECT * FROM users',
        'SELECT * FROM employees'
    ];

    let queryCount = 0;
    const runNext = () => {
        if (queryCount >= queries.length) {
            db.end();
            return;
        }
        db.query(queries[queryCount], (err, results) => {
            if (err) console.error(err);
            else {
                console.log(`\n--- Query: ${queries[queryCount]} ---`);
                console.log(JSON.stringify(results, null, 2));
            }
            queryCount++;
            runNext();
        });
    };
    runNext();
});
