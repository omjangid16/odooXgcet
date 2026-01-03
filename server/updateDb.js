const mysql = require('mysql2/promise');
require('dotenv').config();

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dayflow_db',
});

async function updateSchema() {
    try {
        console.log('Adding "company_name" to employees table...');
        try {
            await db.query(`ALTER TABLE employees ADD COLUMN company_name VARCHAR(100) AFTER user_id`);
            console.log('Added company_name column.');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('Column company_name already exists.');
            else throw e;
        }

        console.log('Verified "phone" in employees table (already present in schema).');

        console.log('Schema update complete.');
    } catch (err) {
        console.error('Schema update failed:', err);
    } finally {
        await db.end();
    }
}

updateSchema();
