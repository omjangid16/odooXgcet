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

    console.log("--- ROLES ---");
    const [roles] = await db.promise().query("SELECT * FROM roles");
    console.log(roles);

    console.log("\n--- USERS with ROLES ---");
    const [users] = await db.promise().query(`
        SELECT u.user_id, u.email, u.role_id, r.role_name 
        FROM users u 
        JOIN roles r ON u.role_id = r.role_id
    `);
    console.log(users);

    db.end();
});
