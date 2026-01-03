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

    console.log("--- FULL ROLES TABLE ---");
    const [roles] = await db.promise().query("SELECT * FROM roles");
    console.log(JSON.stringify(roles, null, 2));

    console.log("--- FULL USERS TABLE ---");
    const [users] = await db.promise().query("SELECT user_id, email, role_id FROM users");
    console.log(JSON.stringify(users, null, 2));

    db.end();
});
