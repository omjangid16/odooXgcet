import { useState, useEffect } from 'react';

export default function Dashboard() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user.role || 'Employee';

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Dashboard</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>
                    Welcome back, <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>{user.name || role}</span>
                </p>
            </div>

            {(role === 'Admin' || role === 'HR') ? <AdminDashboard /> : <EmployeeDashboard />}

        </div>
    )
}

function EmployeeDashboard() {
    const [todayRecord, setTodayRecord] = useState(null);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchTodayAttendance = () => {
        const todayStr = new Date().toISOString().slice(0, 10);
        // Use string concatenation to avoid backtick issues
        fetch('http://localhost:3000/api/attendance?employeeId=' + user.employeeId + '&date=' + todayStr)
            .then(res => res.json())
            .then(data => {
                // API verifies the date, so if we get data, it is for today.
                // Handle potential timezone mismatch in returned string by relying on API query success.
                // console.log("Dashboard attendance data:", data);
                const record = data.length > 0 ? data[0] : null;
                setTodayRecord(record);
            })
            .catch(err => console.error(err));
    };

    useEffect(() => {
        if (user.employeeId) fetchTodayAttendance();
    }, [user.employeeId]);

    const handleCheckIn = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/attendance/checkin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employeeId: user.employeeId })
            });
            if (res.ok) fetchTodayAttendance();
            else alert('Check-in failed');
        } catch (err) { console.error(err); }
    };

    const handleCheckOut = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/attendance/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employeeId: user.employeeId })
            });
            if (res.ok) fetchTodayAttendance();
            else alert('Check-out failed');
        } catch (err) { console.error(err); }
    };

    // Calculate Status text
    let workHoursDisplay = 'Absent';
    if (todayRecord) {
        if (todayRecord.check_out) {
            workHoursDisplay = 'Not Working'; // As requested
        } else {
            workHoursDisplay = 'Working...';
        }
    }

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div className="card">
                <h3>Attendance</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>
                    {workHoursDisplay}
                </p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    {todayRecord ? 'Check-in: ' + (todayRecord.check_in?.slice(0, 5)) : 'Not checked in yet'}
                </p>

                {(!todayRecord || todayRecord.check_out) ? (
                    <button
                        onClick={handleCheckIn}
                        className="btn btn-primary w-full"
                        style={{ marginTop: '1rem' }}
                    >
                        Check In
                    </button>
                ) : (
                    <button
                        onClick={handleCheckOut}
                        className="btn w-full"
                        style={{ marginTop: '1rem', backgroundColor: '#ef4444', color: 'white', border: 'none' }}
                    >
                        Check Out
                    </button>
                )}
            </div>
            <div className="card">
                <h3>Leave Balance</h3>
                <div className="flex justify-between items-center" style={{ marginTop: '1rem' }}>
                    <div className="text-center">
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>12</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Casual</p>
                    </div>
                    <div className="text-center">
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>5</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Sick</p>
                    </div>
                    <div className="text-center">
                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>2</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Privilege</p>
                    </div>
                </div>
            </div>
            <div className="card">
                <h3>Recent Activity</h3>
                <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
                    <li className="flex justify-between" style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                        <span>Leave Approved</span>
                        <span style={{ color: 'var(--color-success)' }}>Success</span>
                    </li>
                    <li className="flex justify-between" style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                        <span>Salary Credited</span>
                        <span style={{ color: 'var(--color-text-muted)' }}>Yesterday</span>
                    </li>
                </ul>
            </div>
        </div>
    )
}

function AdminDashboard() {
    const [stats, setStats] = useState({ totalEmployees: 0, onLeaveToday: 0, pendingRequests: 0 });
    const [leaves, setLeaves] = useState([]);

    const fetchDashboardData = () => {
        // Fetch Employees Count
        fetch('http://localhost:3000/api/employees')
            .then(res => res.json())
            .then(data => setStats(prev => ({ ...prev, totalEmployees: data.length })))
            .catch(err => console.error(err));

        // Fetch Leaves
        fetch('http://localhost:3000/api/leaves')
            .then(res => res.json())
            .then(data => {
                setLeaves(data);

                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const onLeave = data.filter(l => {
                    if (l.status !== 'Approved') return false;
                    const start = new Date(l.start_date);
                    const end = new Date(l.end_date);
                    return today >= start && today <= end;
                }).length;

                const pending = data.filter(l => l.status === 'Pending').length;

                setStats(prev => ({ ...prev, onLeaveToday: onLeave, pendingRequests: pending }));
            })
            .catch(err => console.error(err));
    }

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleLeaveAction = async (id, status) => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const res = await fetch(`http://localhost:3000/api/leaves/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, approvedBy: user.employeeId })
            });
            if (res.ok) fetchDashboardData();
            else alert('Action failed');
        } catch (err) { console.error(err); }
    };

    return (
        <div className="flex flex-col gap-6">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                <div className="card">
                    <h3>Total Employees</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>{stats.totalEmployees}</p>
                    <p style={{ color: 'var(--color-text-muted)' }}>Registered</p>
                </div>
                <div className="card">
                    <h3>On Leave Today</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.onLeaveToday || 0}</p>
                    <p style={{ color: 'var(--color-text-muted)' }}>Approved</p>
                </div>
                <div className="card">
                    <h3>Pending Requests</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-danger)' }}>{stats.pendingRequests || 0}</p>
                    <p style={{ color: 'var(--color-text-muted)' }}>Requires Action</p>
                </div>
            </div>

            <div className="card">
                <h3 className="mb-4">Recent Leave Requests</h3>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border)' }}>
                                <th style={{ padding: '1rem' }}>Employee</th>
                                <th style={{ padding: '1rem' }}>Type</th>
                                <th style={{ padding: '1rem' }}>Duration</th>
                                <th style={{ padding: '1rem' }}>Reason</th>
                                <th style={{ padding: '1rem' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leaves.slice(0, 5).map(leave => (
                                <LeaveRow
                                    key={leave.leave_id}
                                    leave={leave}
                                    onAction={handleLeaveAction}
                                />
                            ))}
                            {leaves.length === 0 && (
                                <tr><td colSpan="5" className="p-4 text-center text-gray-500">No recent requests</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

function LeaveRow({ leave, onAction }) {
    const { leave_id, employee_name, leave_name, start_date, end_date, remarks, status } = leave;
    const dateStr = `${new Date(start_date).toLocaleDateString()} - ${new Date(end_date).toLocaleDateString()}`;

    return (
        <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
            <td style={{ padding: '1rem' }}>
                <div className="flex items-center gap-2">
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                        {employee_name?.charAt(0) || '?'}
                    </div>
                    {employee_name}
                </div>
            </td>
            <td style={{ padding: '1rem' }}><span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: '#fef3c7', color: '#b45309', fontSize: '0.85rem' }}>{leave_name}</span></td>
            <td style={{ padding: '1rem' }}>{dateStr}</td>
            <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{remarks}</td>
            <td style={{ padding: '1rem' }}>
                {status === 'Pending' ? (
                    <div className="flex gap-2">
                        <button onClick={() => onAction(leave_id, 'Approved')} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--color-success)', color: 'var(--color-success)', background: 'white', cursor: 'pointer' }}>✓</button>
                        <button onClick={() => onAction(leave_id, 'Rejected')} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--color-danger)', color: 'var(--color-danger)', background: 'white', cursor: 'pointer' }}>✕</button>
                    </div>
                ) : (
                    <span className={`badge ${status === 'Approved' ? 'badge-success' : 'badge-danger'}`}>
                        {status}
                    </span>
                )}
            </td>
        </tr>
    )
}
