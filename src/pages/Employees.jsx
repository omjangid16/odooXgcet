import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:3000/api/employees')
            .then(res => res.json())
            .then(data => setEmployees(data))
            .catch(err => console.error(err));
    }, []);

    const filteredEmployees = employees.filter(emp =>
        emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            {/* Header / Toolbar */}
            <div className="flex justify-between items-center mb-8">
                <button className="btn btn-primary" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary-dark)', boxShadow: 'none' }}>
                    NEW
                </button>

                <div className="search-container mx-4">
                    <Search className="search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Search employees..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div style={{ width: '60px' }}></div>
            </div>

            {/* Grid */}
            <div className="grid-cards">
                {filteredEmployees.map(emp => (
                    <EmployeeCard key={emp.employee_id} employee={emp} onClick={() => navigate(`/profile?id=${emp.employee_id}`)} />
                ))}
            </div>
        </div>
    );
}

function EmployeeCard({ employee, onClick }) {
    return (
        <div onClick={onClick} className="employee-card">
            <div className="absolute top-4 right-4 badge badge-success" style={{ width: 8, height: 8, padding: 0 }}></div>

            <div className="employee-avatar">
                {employee.profile_picture ? (
                    <img src={employee.profile_picture} alt={employee.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                    employee.name?.[0]
                )}
            </div>

            <h3 className="employee-name">{employee.name}</h3>
            <p className="employee-role">{employee.designation || employee.role_name}</p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{employee.email}</p>
        </div>
    );
}
