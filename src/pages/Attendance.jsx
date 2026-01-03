import { useState, useEffect } from 'react';

export default function Attendance() {
    const [attendance, setAttendance] = useState([]);
    const [filteredAttendance, setFilteredAttendance] = useState([]);
    const [displayedData, setDisplayedData] = useState([]);
    const [todayRecord, setTodayRecord] = useState(null);
    const [searchDate, setSearchDate] = useState(new Date().toISOString().slice(0, 10));
    const [searchText, setSearchText] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isEmployee = user.role !== 'Admin' && user.role !== 'HR';

    const fetchAttendance = () => {
        const url = isEmployee
            ? 'http://localhost:3000/api/attendance?employeeId=' + user.employeeId
            : 'http://localhost:3000/api/attendance';

        fetch(url)
            .then(res => res.json())
            .then(data => {
                setAttendance(data);
                // Find today's record for this user using locale-aware date comparison
                const todayDate = new Date().toDateString();
                const today = data.find(r =>
                    new Date(r.date).toDateString() === todayDate &&
                    r.employee_id == user.employeeId
                );
                setTodayRecord(today);
            })
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchAttendance();
    }, []);

    // Effect to filter data whenever 'attendance' or 'filter' changes
    useEffect(() => {
        if (!attendance.length) {
            setFilteredAttendance([]);
            setDisplayedData([]);
            return;
        }

        // 1. Filter by Date
        const [y, m, d] = searchDate.split('-').map(Number);
        const targetDateStr = new Date(y, m - 1, d).toDateString();

        const dateFiltered = attendance.filter(r =>
            new Date(r.date).toDateString() === targetDateStr
        );

        setFilteredAttendance(dateFiltered);

        // 2. Grouping (for Admin/HR) OR Pass-through (Employee)
        let processed = [];

        if (!isEmployee) {
            const grouped = {};
            dateFiltered.forEach(r => {
                const key = `${r.employee_id}`; // Group by employee for this day 

                if (!grouped[key]) {
                    grouped[key] = {
                        ...r,
                        sessions: [],
                        totalMinutes: 0
                    };
                }

                grouped[key].sessions.push(r);

                // Calculate duration for this session
                if (r.check_in && r.check_out) {
                    const [h1, m1] = r.check_in.split(':');
                    const [h2, m2] = r.check_out.split(':');
                    const diff = (parseInt(h2) * 60 + parseInt(m2)) - (parseInt(h1) * 60 + parseInt(m1));
                    grouped[key].totalMinutes += diff;
                }
            });
            processed = Object.values(grouped);
        } else {
            processed = dateFiltered;
        }

        // 3. Filter by Name (Admin/HR only)
        if (!isEmployee && searchText.trim()) {
            const lowerSearch = searchText.toLowerCase();
            processed = processed.filter(r =>
                (r.employee_name && r.employee_name.toLowerCase().includes(lowerSearch)) ||
                (r.employee_id && r.employee_id.toString().includes(lowerSearch))
            );
        }

        setDisplayedData(processed);

    }, [attendance, searchDate, searchText, isEmployee]);


    /* OLD CODE REMOVED via commenting out to ensure safe replace, effectively overwriting it */
    // const unused = () => {





    // Grouping logic for Admin/HR to show one row per employee per day



    const handleCheckIn = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/attendance/checkin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employeeId: user.employeeId })
            });
            if (res.ok) fetchAttendance();
            else {
                const d = await res.json();
                alert(d.error || 'Check-in failed');
            }
        } catch (err) { console.error(err); }
    };

    const handleCheckOut = async () => {
        try {
            const res = await fetch('http://localhost:3000/api/attendance/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ employeeId: user.employeeId })
            });
            if (res.ok) fetchAttendance();
            else alert('Check-out failed');
        } catch (err) { console.error(err); }
    };

    const handleRowClick = (record) => {
        if (!isEmployee) { // Only for Admin/HR
            setSelectedEmployee(record);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="page-title">Attendance</h1>

                {/* Check In/Out Widget for Employees ONLY */}
                {isEmployee && user.employeeId && (
                    <div className="flex gap-4 items-center">
                        {(!todayRecord || todayRecord.check_out) ? (
                            <button
                                onClick={handleCheckIn}
                                className="btn btn-primary"
                                style={{ fontSize: '1rem', padding: '0.75rem 1.5rem' }}
                            >
                                Check In Now
                            </button>
                        ) : (
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-semibold text-green-700">
                                    Checked In: {todayRecord.check_in?.slice(0, 5)}
                                </span>
                                <button
                                    onClick={handleCheckOut}
                                    className="btn badge-danger"
                                    style={{ fontSize: '1rem', padding: '0.75rem 1.5rem', backgroundColor: '#ef4444', color: 'white', border: 'none' }}
                                >
                                    Check Out Now
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Search & Filter Controls */}
            <div className="flex flex-wrap gap-4 mb-6 bg-white p-3 rounded-lg border border-gray-100 items-center">
                {!isEmployee && (
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="Search employee..."
                            value={searchText}
                            onChange={e => setSearchText(e.target.value)}
                            className="input"
                            style={{ paddingLeft: '2.5rem', width: '250px' }}
                        />
                        <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>🔍</span>
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-500">Date:</span>
                    <input
                        type="date"
                        value={searchDate}
                        onChange={e => setSearchDate(e.target.value)}
                        className="input"
                        style={{ width: 'auto' }}
                    />
                </div>

                {/* Quick Today Button */}
                <button
                    onClick={() => setSearchDate(new Date().toISOString().slice(0, 10))}
                    className="btn"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', border: '1px solid var(--color-border)' }}
                >
                    Today
                </button>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                {!isEmployee && <th>Employee Name</th>}
                                <th>{!isEmployee ? 'First In' : 'Check In'}</th>
                                <th>{!isEmployee ? 'Last Out' : 'Check Out'}</th>
                                <th>{!isEmployee ? 'Total Hours' : 'Work Hours'}</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedData.map((record, idx) => {
                                let workHours = '--';
                                let sessions = record.sessions || [record]; // If grouped, use sessions, else use record itself

                                // Logic for Admin View (Grouped)
                                if (!isEmployee && record.totalMinutes !== undefined) {
                                    const h = Math.floor(record.totalMinutes / 60);
                                    const m = record.totalMinutes % 60;
                                    workHours = `${h}h ${m}m`;
                                }
                                // Logic for Employee View (Single Record)
                                else if (record.check_in && record.check_out) {
                                    const [h1, m1] = record.check_in.split(':');
                                    const [h2, m2] = record.check_out.split(':');
                                    const diff = (parseInt(h2) * 60 + parseInt(m2)) - (parseInt(h1) * 60 + parseInt(m1));
                                    const h = Math.floor(diff / 60);
                                    const m = diff % 60;
                                    workHours = `${h}h ${m}m`;
                                }

                                // For Admin view, show first check-in and last check-out of the day if multiple sessions
                                // Sessions are usually sorted by DB DESC order, so first session is last in array? 
                                // No, default sort is DESC. so First In is last element. Last Out is first element.
                                // Actually let's just sort to be safe.
                                if (record.sessions) record.sessions.sort((a, b) => a.check_in.localeCompare(b.check_in));

                                const displayCheckIn = record.sessions ? record.sessions[0].check_in : record.check_in;
                                const displayCheckOut = record.sessions ? record.sessions[record.sessions.length - 1].check_out : record.check_out;

                                return (
                                    <tr
                                        key={idx}
                                        onClick={() => handleRowClick(record)}
                                        style={{ cursor: !isEmployee ? 'pointer' : 'default', transition: 'background 0.2s' }}
                                        className={!isEmployee ? "hover:bg-gray-50" : ""}
                                    >
                                        <td style={{ fontWeight: 500 }}>
                                            {new Date(record.date).toLocaleDateString()}
                                        </td>
                                        {!isEmployee && (
                                            <td style={{ fontWeight: 500, color: 'var(--color-primary)' }}>
                                                {record.employee_name || record.employee_id}
                                            </td>
                                        )}
                                        <td>{displayCheckIn?.slice(0, 5) || '--'}</td>
                                        <td>{displayCheckOut?.slice(0, 5) || '--'}</td>
                                        <td style={{ fontFamily: 'monospace' }}>{workHours}</td>
                                        <td>
                                            <span className={`badge ${record.check_out ? 'badge-warning' :
                                                record.check_in ? 'badge-success' : 'badge-danger'
                                                }`}>
                                                {record.check_out ? 'Completed' : (record.check_in ? 'Present' : 'Absent')}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {displayedData.length === 0 && (
                                <tr>
                                    <td colSpan={isEmployee ? 5 : 6} className="text-center p-6 text-gray-500">
                                        No attendance records found for this date/search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* HR Detail Modal */}
            {selectedEmployee && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div className="card" style={{ width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }}>
                        <div className="mb-6">
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Attendance Details</h2>
                            <p style={{ color: 'var(--color-text-muted)' }}>
                                {selectedEmployee.employee_name} • {new Date(selectedEmployee.date).toDateString()}
                            </p>
                        </div>

                        <div style={{ background: '#f9fafb', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center' }}>
                            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Total Duration</p>
                            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                                {Math.floor(selectedEmployee.totalMinutes / 60)}h {selectedEmployee.totalMinutes % 60}m
                            </p>
                        </div>

                        <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left' }}>
                                    <th style={{ padding: '0.75rem' }}>Session</th>
                                    <th style={{ padding: '0.75rem' }}>Check In</th>
                                    <th style={{ padding: '0.75rem' }}>Check Out</th>
                                    <th style={{ padding: '0.75rem' }}>Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedEmployee.sessions.map((session, i) => {
                                    let dur = '--';
                                    if (session.check_in && session.check_out) {
                                        const [h1, m1] = session.check_in.split(':');
                                        const [h2, m2] = session.check_out.split(':');
                                        const diff = (parseInt(h2) * 60 + parseInt(m2)) - (parseInt(h1) * 60 + parseInt(m1));
                                        dur = `${Math.floor(diff / 60)}h ${diff % 60}m`;
                                    }
                                    return (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '0.75rem' }}>{i + 1}</td>
                                            <td style={{ padding: '0.75rem' }}>{session.check_in?.slice(0, 5)}</td>
                                            <td style={{ padding: '0.75rem' }}>{session.check_out?.slice(0, 5) || 'Active'}</td>
                                            <td style={{ padding: '0.75rem', fontFamily: 'monospace' }}>{dur}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        <button
                            onClick={() => setSelectedEmployee(null)}
                            className="btn btn-primary w-full mt-6"
                        >
                            Back
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
