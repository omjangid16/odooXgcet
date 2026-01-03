const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'dayflow_db'
});

db.connect(async (err) => {
    if (err) {
        console.error('Database connection failed:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL');

    // Order matters due to foreign key constraints: child tables first
    const commands = [
        "DELETE FROM salary_details",
        "DELETE FROM attendance",
        "DELETE FROM leave_requests",
        "DELETE FROM employees",
        "DELETE FROM users"
    ];

    try {
        for (const sql of commands) {
            await db.promise().query(sql);
            console.log(`Executed: ${sql}`);
        }
        console.log("All transactional data cleared successfully.");
    } catch (e) {
        console.error("Error clearing data:", e);
    } finally {
        db.end();
    }
});
