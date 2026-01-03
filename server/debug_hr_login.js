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
    console.log('Connected');

    try {
        // Find HR Role ID
        const [roles] = await db.promise().query("SELECT * FROM roles WHERE role_name = 'HR'");
        console.log('HR Role:', roles);

        if (roles.length > 0) {
            const roleId = roles[0].role_id;
            // Find Users with this role
            const [users] = await db.promise().query("SELECT * FROM users WHERE role_id = ?", [roleId]);
            console.log('HR Users:', users);

            if (users.length > 0) {
                const user = users[0];
                console.log('Found HR User:', user.email, 'ID:', user.user_id);

                // Check if employee record exists
                const [emp] = await db.promise().query("SELECT * FROM employees WHERE user_id = ?", [user.user_id]);
                console.log('Employee Record for User ' + user.user_id + ':', emp);

                if (emp.length === 0) {
                    console.log('CRITICAL: No employee record found for user_id', user.user_id);
                } else {
                    console.log('Employee record exists. Retrying JOIN query manually...');
                    const [res] = await db.promise().query(
                        `SELECT * FROM users u JOIN employees e ON u.user_id = e.user_id WHERE u.user_id = ?`,
                        [user.user_id]
                    );
                    console.log('Manual JOIN result:', res);
                }
            } else {
                console.log('No HR users found');
            }
        }
    } catch (e) {
        console.error(e);
    }
    db.end();
});
