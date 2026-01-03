const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'dayflow_db'
});

db.connect(async err => {
    if (err) { console.error(err); return; }

    // Check specific user IDs
    const [u11] = await db.promise().query("SELECT * FROM users WHERE user_id = 11");
    const [u13] = await db.promise().query("SELECT * FROM users WHERE user_id = 13");

    console.log('User 11:', u11);
    console.log('User 13:', u13);

    db.end();
});
