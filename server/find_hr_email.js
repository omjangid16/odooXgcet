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

    // Get HR Users
    const [hrUsers] = await db.promise().query(`
        SELECT u.user_id, u.email, r.role_name 
        FROM users u 
        JOIN roles r ON u.role_id = r.role_id 
        WHERE r.role_name = 'HR'
    `);
    console.log("HR Users:", hrUsers);
    db.end();
});
