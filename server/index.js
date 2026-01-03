const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// Database Connection
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'dayflow_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test Connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
    } else {
        console.log('Connected to MySQL Database');
        connection.release();
    }
});

// --- ROUTES ---

app.get('/api/leave-types', async (req, res) => {
    try {
        const [rows] = await db.promise().query('SELECT * FROM leave_types');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 1. Auth: Register
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, phone, companyName, role } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        // Get role_id
        const [roles] = await db.promise().query('SELECT role_id FROM roles WHERE role_name = ?', [role]);
        if (roles.length === 0) return res.status(400).json({ error: 'Invalid role' });
        const roleId = roles[0].role_id;

        // Insert User
        const [result] = await db.promise().query(
            'INSERT INTO users (email, password_hash, role_id, is_verified) VALUES (?, ?, ?, ?)',
            [email, hashedPassword, roleId, true]
        );

        const userId = result.insertId;

        // Create Employee Record
        await db.promise().query(
            'INSERT INTO employees (user_id, name, phone, company_name, department, designation) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, name || 'New User', phone || null, companyName || null, 'General', role]
        );

        res.json({ message: 'User registered successfully', userId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// 2. Auth: Login
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users] = await db.promise().query(
            `SELECT u.user_id, u.email, u.password_hash, r.role_name, e.employee_id, e.name 
       FROM users u 
       JOIN roles r ON u.role_id = r.role_id 
       LEFT JOIN employees e ON u.user_id = e.user_id
       WHERE u.email = ?`,
            [email]
        );

        if (users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

        const user = users[0];
        const match = await bcrypt.compare(password, user.password_hash);

        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        res.json({
            message: 'Login successful',
            user: {
                id: user.user_id,
                email: user.email,
                role: user.role_name,
                name: user.name,
                employeeId: user.employee_id
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
});

// 3. Get Profile
app.get('/api/employees/:id', async (req, res) => {
    try {
        const [rows] = await db.promise().query('SELECT * FROM employees WHERE employee_id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: "Not found" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Update Profile
app.put('/api/employees/:id', async (req, res) => {
    const { name, phone, address, designation, department, joining_date, about, skills, certifications } = req.body;
    try {
        await db.promise().query(
            'UPDATE employees SET name=?, phone=?, address=?, designation=?, department=?, joining_date=?, about=?, skills=?, certifications=? WHERE employee_id=?',
            [name, phone, address, designation, department, joining_date, about, JSON.stringify(skills), JSON.stringify(certifications), req.params.id]
        );
        res.json({ message: "Profile updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Get All Employees
app.get('/api/employees', async (req, res) => {
    try {
        const [rows] = await db.promise().query(`
            SELECT e.*, u.role_id, r.role_name 
            FROM employees e 
            JOIN users u ON e.user_id = u.user_id 
            JOIN roles r ON u.role_id = r.role_id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. Attendance API
app.get('/api/attendance', async (req, res) => {
    const { employeeId, date } = req.query;
    try {
        let query = 'SELECT a.*, e.name as employee_name FROM attendance a LEFT JOIN employees e ON a.employee_id = e.employee_id';
        let params = [];
        let conditions = [];

        if (employeeId) {
            conditions.push('a.employee_id = ?');
            params.push(employeeId);
        }
        if (date) {
            conditions.push('a.date = ?');
            params.push(date);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        query += ' ORDER BY a.date DESC, a.check_in DESC';
        const [rows] = await db.promise().query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/attendance/checkin', async (req, res) => {
    const { employeeId } = req.body;
    const date = new Date().toISOString().slice(0, 10);
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });

    try {
        // Check for an active session (check_out is NULL)
        const [activeSession] = await db.promise().query(
            'SELECT * FROM attendance WHERE employee_id = ? AND date = ? AND check_out IS NULL',
            [employeeId, date]
        );

        if (activeSession.length > 0) {
            return res.status(400).json({ error: 'Already checked in today' });
        }

        await db.promise().query(
            'INSERT INTO attendance (employee_id, date, check_in, status) VALUES (?, ?, ?, ?)',
            [employeeId, date, time, 'Present']
        );
        res.json({ message: 'Checked in successfully', status: 'Present' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/attendance/checkout', async (req, res) => {
    const { employeeId } = req.body;
    const date = new Date().toISOString().slice(0, 10);
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });

    try {
        await db.promise().query(
            'UPDATE attendance SET check_out = ? WHERE employee_id = ? AND date = ? AND check_out IS NULL',
            [time, employeeId, date]
        );
        res.json({ message: 'Checked out successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. Leave Management API
app.get('/api/leaves', async (req, res) => {
    const { employeeId } = req.query;
    try {
        let query = `
            SELECT lr.*, lt.leave_name, e.name as employee_name 
            FROM leave_requests lr 
            JOIN leave_types lt ON lr.leave_type_id = lt.leave_type_id
            JOIN employees e ON lr.employee_id = e.employee_id
        `;
        const params = [];
        if (employeeId) {
            query += ' WHERE lr.employee_id = ?';
            params.push(employeeId);
        }
        query += ' ORDER BY start_date DESC';
        const [rows] = await db.promise().query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/leaves', async (req, res) => {
    const { employeeId, leaveTypeId, startDate, endDate, reason } = req.body;
    console.log('Generating request', req.body);
    try {
        await db.promise().query(
            'INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, remarks, status) VALUES (?, ?, ?, ?, ?, ?)',
            [employeeId, leaveTypeId, startDate, endDate, reason, 'Pending']
        );
        res.json({ message: 'Leave request submitted' });
    } catch (err) {
        console.error("Leave submit error", err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/leaves/:id', async (req, res) => {
    const { status, approvedBy } = req.body;
    try {
        await db.promise().query(
            'UPDATE leave_requests SET status = ?, approved_by = ? WHERE leave_id = ?',
            [status, approvedBy, req.params.id]
        );
        res.json({ message: `Leave request ${status}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 8. Salary API
app.get('/api/salary/:employeeId', async (req, res) => {
    try {
        const [rows] = await db.promise().query('SELECT * FROM salary_details WHERE employee_id = ?', [req.params.employeeId]);
        if (rows.length === 0) return res.json({});
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/salary/:employeeId', async (req, res) => {
    const { basic, hra, standard, bonus, lta, fixed, pf, tax } = req.body;
    const empId = req.params.employeeId;

    try {
        const query = `
            INSERT INTO salary_details (employee_id, basic_salary, hra, standard_allowance, performance_bonus, lta, fixed_allowance, pf_contribution, professional_tax)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            basic_salary=?, hra=?, standard_allowance=?, performance_bonus=?, lta=?, fixed_allowance=?, pf_contribution=?, professional_tax=?
        `;
        const values = [
            empId, basic, hra, standard, bonus, lta, fixed, pf, tax,
            basic, hra, standard, bonus, lta, fixed, pf, tax
        ];

        await db.promise().query(query, values);
        res.json({ message: 'Salary details updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
