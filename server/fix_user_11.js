const mysql = require('mysql2');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'dayflow_db'
});

db.connect(async err => {
    if (err) { console.error(err); return; }

    // Target user: a@gmail.com (User 11)
    const email = 'a@gmail.com';
    const newPass = 'password123';
    const hashedParams = await bcrypt.hash(newPass, 10);

    // 1. Reset Password
    await db.promise().query('UPDATE users SET password_hash = ? WHERE email = ?', [hashedParams, email]);
    console.log(`Password for ${email} reset to '${newPass}'`);

    // 2. Ensure Employee Record Exists
    const [users] = await db.promise().query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (users.length > 0) {
        const userId = users[0].user_id;
        const [emp] = await db.promise().query('SELECT * FROM employees WHERE user_id = ?', [userId]);

        if (emp.length === 0) {
            console.log(`Creating missing employee record for User ${userId}...`);
            await db.promise().query(
                'INSERT INTO employees (user_id, name, phone, department, designation) VALUES (?, ?, ?, ?, ?)',
                [userId, 'HR Manager (A)', '555-0100', 'HR', 'HR Manager']
            );
            console.log('Employee record created.');
        } else {
            console.log('Employee record already exists.');
        }
    }

    db.end();
});
