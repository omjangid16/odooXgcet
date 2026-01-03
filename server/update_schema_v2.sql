USE dayflow_db;

-- Update Employees Table
ALTER TABLE employees ADD COLUMN IF NOT EXISTS company_name VARCHAR(100);
ALTER TABLE employees ADD COLUMN IF NOT EXISTS about TEXT;
ALTER TABLE employees ADD COLUMN IF NOT EXISTS skills TEXT; -- JSON array or comma separated
ALTER TABLE employees ADD COLUMN IF NOT EXISTS certifications TEXT; -- JSON array
ALTER TABLE employees ADD COLUMN IF NOT EXISTS department VARCHAR(100);

-- Update Users Table
ALTER TABLE users ADD COLUMN IF NOT EXISTS login_id VARCHAR(50) UNIQUE;

-- Create Salary Details Table (for the Salary Info tab)
CREATE TABLE IF NOT EXISTS salary_details (
    id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT UNIQUE,
    basic_salary DECIMAL(10,2) DEFAULT 0,
    hra DECIMAL(10,2) DEFAULT 0,
    standard_allowance DECIMAL(10,2) DEFAULT 0,
    performance_bonus DECIMAL(10,2) DEFAULT 0,
    lta DECIMAL(10,2) DEFAULT 0, -- Leave Travel Allowance
    fixed_allowance DECIMAL(10,2) DEFAULT 0,
    pf_contribution DECIMAL(10,2) DEFAULT 0,
    professional_tax DECIMAL(10,2) DEFAULT 0,
    total_annual_ctc DECIMAL(12,2) GENERATED ALWAYS AS ((basic_salary + hra + standard_allowance + performance_bonus + lta + fixed_allowance) * 12) STORED,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
);

-- Ensure Attendance has check_in/out times if not already
-- (already exists in original schema, but ensuring column types)
-- ALTER TABLE attendance MODIFY COLUMN check_in TIME;
-- ALTER TABLE attendance MODIFY COLUMN check_out TIME;

