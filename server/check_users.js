const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'dayflow_db'
});

db.connect(err => {
    if (err) {
        console.error('Connect error:', err);
        return;
    }
    console.log('Connected to DB');

    // Query roles
    db.query('SELECT * FROM roles', (err, roles) => {
        if (err) console.error(err);
        else console.log('Roles:', roles);

        // Query users with their roles
        const query = `
            SELECT u.user_id, u.email, u.role_id, r.role_name 
            FROM users u 
            JOIN roles r ON u.role_id = r.role_id
        `;
        db.query(query, (err, users) => {
            if (err) console.error(err);
            else console.log('Users:', users);
            db.end();
        });
    });
});
