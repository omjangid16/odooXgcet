const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dayflow_db'
});

db.connect();

const types = [
    { id: 1, name: 'Sick Leave' },
    { id: 2, name: 'Casual Leave' },
    { id: 3, name: 'Unpaid Leave' }
];

// Insert or update types
let pending = types.length;
types.forEach(t => {
    db.query('INSERT IGNORE INTO leave_types (leave_type_id, leave_name) VALUES (?, ?)',
        [t.id, t.name],
        (err) => {
            if (err) console.error(err);
            else console.log(`Ensured type ${t.id}: ${t.name}`);
            pending--;
            if (pending === 0) process.exit();
        }
    );
});
