-- Database Schema for Dayflow HRMS
CREATE DATABASE IF NOT EXISTS dayflow_db;
USE dayflow_db;

-- 1. Roles
CREATE TABLE IF NOT EXISTS roles (
    role_id INT PRIMARY KEY AUTO_INCREMENT,
    role_name VARCHAR(50) NOT NULL UNIQUE 
    -- Values: 'Admin', 'HR', 'Employee'
);

INSERT IGNORE INTO roles (role_name) VALUES ('Admin'), ('HR'), ('Employee');

-- 2. Users
CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role_id INT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

-- 3. Employees
CREATE TABLE IF NOT EXISTS employees (
    employee_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    name VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    designation VARCHAR(100),
    department VARCHAR(100),
    joining_date DATE,
    profile_picture VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- 4. Attendance
CREATE TABLE IF NOT EXISTS attendance (
    attendance_id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT,
    date DATE NOT NULL,
    check_in TIME,
    check_out TIME,
    status ENUM('Present', 'Absent', 'Half-day', 'Leave') DEFAULT 'Absent',
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

-- 5. Leave Types
CREATE TABLE IF NOT EXISTS leave_types (
    leave_type_id INT PRIMARY KEY AUTO_INCREMENT,
    leave_name VARCHAR(50) NOT NULL UNIQUE
);

INSERT IGNORE INTO leave_types (leave_name) VALUES ('Paid'), ('Sick'), ('Unpaid');

-- 6. Leave Requests
CREATE TABLE IF NOT EXISTS leave_requests (
    leave_id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT,
    leave_type_id INT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    remarks TEXT,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    approved_by INT, -- References admin user_id or employee_id
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    FOREIGN KEY (leave_type_id) REFERENCES leave_types(leave_type_id)
);

-- 7. Payroll
CREATE TABLE IF NOT EXISTS payroll (
    payroll_id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT,
    month INT,
    year INT,
    basic_salary DECIMAL(10,2),
    allowances DECIMAL(10,2),
    deductions DECIMAL(10,2),
    net_salary DECIMAL(10,2),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

-- 8. Approval Logs
CREATE TABLE IF NOT EXISTS approval_logs (
    approval_id INT PRIMARY KEY AUTO_INCREMENT,
    request_type VARCHAR(50),
    request_id INT,
    approved_by INT,
    comment TEXT,
    status VARCHAR(50),
    approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Documents
CREATE TABLE IF NOT EXISTS documents (
    document_id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT,
    document_type VARCHAR(50),
    file_path VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

-- 10. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    notification_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
