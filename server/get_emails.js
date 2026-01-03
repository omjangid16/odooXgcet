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
    const [rows] = await db.promise().query("SELECT user_id, email FROM users WHERE user_id IN (11, 13)");
    console.log(rows);
    db.end();
});
