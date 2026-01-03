const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
    console.log("Attempting to connect to MySQL to create database...");

    try {
        // 1. Connect without Database to create it
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        await connection.query('CREATE DATABASE IF NOT EXISTS dayflow_db');
        console.log("Database 'dayflow_db' created or already exists.");

        await connection.query('USE dayflow_db');

        // 2. Read and Run Schema
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Split by semicolon to run multiple queries (simple splitter)
        const queries = schemaSql.split(';').filter(q => q.trim().length > 0);

        for (const query of queries) {
            try {
                await connection.query(query);
            } catch (err) {
                console.warn("Query warning (might be okay if ignoring dupes):", err.message);
            }
        }

        console.log("Schema imported successfully.");
        await connection.end();

        console.log("Setup Complete! You can now run the server.");
        process.exit(0);

    } catch (err) {
        console.error("Setup Failed:", err.message);
        if (err.code === 'ECONNREFUSED') {
            console.error("Could not connect to MySQL. valid login/password? Is MySQL running?");
        }
        process.exit(1);
    }
}

setup();
