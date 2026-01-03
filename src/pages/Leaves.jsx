import { useState, useEffect } from 'react';

export default function Leaves() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user.role || 'Employee';
    const [showModal, setShowModal] = useState(false);

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="page-title">Leaves</h1>
                {role === 'Employee' && (
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        Apply Leave
                    </button>
                )}
            </div>

            {role === 'Employee' ? <EmployeeLeaves /> : <AdminLeaves />}

            {showModal && (
                <LeaveApplicationModal
                    onClose={() => setShowModal(false)}
                    employeeId={user.employeeId}
                />
            )}
        </div>
    )
}

function LeaveApplicationModal({ onClose, employeeId }) {
    const [formData, setFormData] = useState({
        type: '',
        fromDate: '',
        toDate: '',
        reason: '' // Added reason as it's common, though not explicitly asked, it's good practice
    });
    const [leaveTypes, setLeaveTypes] = useState([]);

    useEffect(() => {
        // Fetch leave types to map names to IDs
        fetch('http://localhost:3000/api/leave-types')
            .then(res => res.json())
            .then(data => setLeaveTypes(data))
            .catch(err => console.error("Failed to fetch leave types", err));
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleDiscard = () => {
        setFormData({ type: '', fromDate: '', toDate: '', reason: '' });
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Find ID for the selected type (assuming user selects by name or value is ID)
        // If the backend expects ID, we should use the fetched ID.
        // For this specific requirement "Paid, Unpaid, Sick", let's try to match them.

        try {
            const response = await fetch('http://localhost:3000/api/leaves', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId,
                    leaveTypeId: formData.type, // Assuming dropdown value is the ID
                    startDate: formData.fromDate,
                    endDate: formData.toDate,
                    reason: formData.reason
                })
            });

            if (response.ok) {
                alert('Leave request submitted successfully!');
                handleDiscard();
                // Ideally refresh the list here
                window.location.reload(); // Simple refresh for now
            } else {
                const data = await response.json();
                alert(`Failed to submit: ${data.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error(error);
            alert(`Error submitting request: ${error.message}`);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card w-full max-w-md bg-white p-6 rounded-lg shadow-xl" style={{ maxWidth: '500px', width: '100%', background: 'white', padding: '2rem', borderRadius: '12px' }}>
                <h2 className="text-xl font-bold mb-4">Apply for Leave</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="form-group">
                        <label className="form-label">Leave Type</label>
                        <select
                            name="type"
                            className="input w-full"
                            value={formData.type}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Type</option>
                            {leaveTypes.length > 0 ? (
                                leaveTypes.map(lt => (
                                    <option key={lt.leave_type_id} value={lt.leave_type_id}>{lt.leave_name}</option>
                                ))
                            ) : (
                                // Fallback if API fails or is empty, manually adding the requested ones with arbitrary IDs for UI demo
                                <>
                                    <option value="1">Sick Leave</option>
                                    <option value="2">Casual Leave (Paid)</option>
                                    <option value="3">Unpaid Leave</option>
                                </>
                            )}
                        </select>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="form-group w-full md:flex-1">
                            <label className="form-label">From Date</label>
                            <input
                                type="date"
                                name="fromDate"
                                className="input w-full"
                                value={formData.fromDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group w-full md:flex-1">
                            <label className="form-label">To Date</label>
                            <input
                                type="date"
                                name="toDate"
                                className="input w-full"
                                value={formData.toDate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* Optional Reason Field */}
                    {/* <div className="form-group">
                        <label className="form-label">Reason</label>
                        <textarea name="reason" className="input w-full" rows="3" onChange={handleChange}></textarea>
                    </div> */}

                    <div className="flex gap-4 mt-4" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" className="btn btn-secondary flex-1" onClick={handleDiscard} style={{ flex: 1 }}>
                            Discard
                        </button>
                        <button type="submit" className="btn btn-primary flex-1" style={{ flex: 1 }}>
                            Submit
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function EmployeeLeaves() {
    const [leaves, setLeaves] = useState([]);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (user.employeeId) {
            fetch(`http://localhost:3000/api/leaves?employeeId=${user.employeeId}`)
                .then(res => res.json())
                .then(data => setLeaves(data))
                .catch(err => console.error(err));
        }
    }, [user.employeeId]);

    return (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="p-6 border-b border-gray-100">
                <h3 className="font-semibold text-lg">My Leave History</h3>
            </div>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                <table>
                    <thead>
                        <tr>
                            <th>Type</th>
                            <th>Dates</th>
                            <th>Days</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaves.length > 0 ? (
                            leaves.map(leave => (
                                <tr key={leave.leave_id}>
                                    <td>{leave.leave_name}</td>
                                    <td>
                                        {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                    </td>
                                    <td>
                                        {Math.ceil((new Date(leave.end_date) - new Date(leave.start_date)) / (1000 * 60 * 60 * 24)) + 1}
                                    </td>
                                    <td>
                                        <span className={`badge ${leave.status === 'Approved' ? 'badge-success' :
                                            leave.status === 'Rejected' ? 'badge-danger' : 'badge-warning'
                                            }`}>
                                            {leave.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="text-center p-4">No leave history found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

function AdminLeaves() {
    const [leaves, setLeaves] = useState([]);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetch('http://localhost:3000/api/leaves')
            .then(res => res.json())
            .then(data => setLeaves(data))
            .catch(err => console.error(err));
    }, []);

    const handleAction = async (id, status) => {
        // Optimistic UI update could go here, but we'll stick to safe refresh
        try {
            await fetch(`http://localhost:3000/api/leaves/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    approvedBy: user.employeeId || 1 // Use actual admin ID, fallback to 1
                })
            });

            // Refresh the list to reflect status change
            const res = await fetch('http://localhost:3000/api/leaves');
            const data = await res.json();
            setLeaves(data);

            alert(`Leave request has been ${status.toLowerCase()}.`);
        } catch (err) {
            console.error(err);
            alert('Failed to update leave status');
        }
    };

    return (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="p-6 border-b border-gray-100">
                <h3 className="font-semibold text-lg">Pending Approvals</h3>
            </div>
            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th>
                            <th>Type</th>
                            <th>Date Range</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaves.length > 0 ? (
                            leaves.map(leave => (
                                <tr key={leave.leave_id}>
                                    <td className="font-medium">{leave.employee_name}</td>
                                    <td>{leave.leave_name}</td>
                                    <td>{new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}</td>
                                    <td className="text-gray-500">{leave.remarks}</td>
                                    <td>
                                        <span className={`badge ${leave.status === 'Approved' ? 'badge-success' :
                                            leave.status === 'Rejected' ? 'badge-danger' : 'badge-warning'
                                            }`}>
                                            {leave.status}
                                        </span>
                                    </td>
                                    <td>
                                        {leave.status === 'Pending' ? (
                                            <div className="flex gap-2">
                                                <button
                                                    className="btn badge-success"
                                                    style={{ cursor: 'pointer', border: 'none' }}
                                                    onClick={() => handleAction(leave.leave_id, 'Approved')}
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    className="btn badge-danger"
                                                    style={{ cursor: 'pointer', border: 'none' }}
                                                    onClick={() => handleAction(leave.leave_id, 'Rejected')}
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-500">Processed</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="text-center p-4">No pending leave requests.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
