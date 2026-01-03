const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runSqlFile() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'dayflow_db',
        multipleStatements: true
    });

    try {
        const sql = fs.readFileSync(path.join(__dirname, 'update_schema_v2.sql'), 'utf8');
        console.log('Running update_schema_v2.sql...');
        await connection.query(sql);
        console.log('Schema updated successfully.');
    } catch (err) {
        console.error('Error updating schema:', err);
    } finally {
        await connection.end();
    }
}

runSqlFile();
