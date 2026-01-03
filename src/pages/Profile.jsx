import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Save, User, DollarSign, Lock, Briefcase } from 'lucide-react';

export default function Profile() {
    const [searchParams] = useSearchParams();
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const profileId = searchParams.get('id') || currentUser.employeeId;

    // For admins viewing others, we can edit salary. For self, we can edit personal info.
    const canEditSalary = currentUser.role === 'Admin';
    const canEditProfile = currentUser.role === 'Admin' || currentUser.employeeId == profileId;

    const [activeTab, setActiveTab] = useState('public');
    const [employee, setEmployee] = useState(null);
    const [salary, setSalary] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!profileId) return;

        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch Employee Basic Info
                const empRes = await fetch(`http://localhost:3000/api/employees/${profileId}`);
                const empData = await empRes.json();

                // Parse JSON fields if string
                if (typeof empData.skills === 'string') empData.skills = JSON.parse(empData.skills || '[]');
                if (typeof empData.certifications === 'string') empData.certifications = JSON.parse(empData.certifications || '[]');

                setEmployee(empData);

                // Fetch Salary if Admin
                if (canEditSalary) {
                    const salRes = await fetch(`http://localhost:3000/api/salary/${profileId}`);
                    const salData = await salRes.json();
                    setSalary(salData);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [profileId, canEditSalary]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            await fetch(`http://localhost:3000/api/employees/${profileId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(employee)
            });
            alert('Profile updated details!');
        } catch (err) { alert('Failed to update'); }
    };

    const handleUpdateSalary = async (e) => {
        e.preventDefault();
        try {
            await fetch(`http://localhost:3000/api/salary/${profileId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(salary)
            });
            alert('Salary structure updated!');
        } catch (err) { alert('Failed to update'); }
    };

    if (loading) return <div className="text-center p-6 text-gray-500">Loading Profile...</div>;
    if (!employee) return <div className="text-center p-6 text-gray-500">Employee not found.</div>;

    return (
        <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
            {/* Header Card */}
            <div className="profile-header">
                <div style={{
                    width: '96px', height: '96px', borderRadius: '50%', backgroundColor: 'var(--color-primary-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary-dark)'
                }}>
                    {employee.name?.[0]}
                </div>
                <div style={{ flex: 1 }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)', marginBottom: '0.5rem' }}>{employee.name}</h1>
                    <div className="grid-cards" style={{ gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}><span style={{ fontWeight: 500 }}>Department:</span> {employee.department || 'Not Assigned'}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}><span style={{ fontWeight: 500 }}>Role:</span> {employee.designation || employee.role_name}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}><span style={{ fontWeight: 500 }}>Email:</span> {currentUser.email}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}><span style={{ fontWeight: 500 }}>Joined:</span> {employee.joining_date ? new Date(employee.joining_date).toLocaleDateString() : 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="tab-list">
                <TabButton active={activeTab === 'public'} onClick={() => setActiveTab('public')} icon={<User size={18} />} label="Public Profile" />
                <TabButton active={activeTab === 'private'} onClick={() => setActiveTab('private')} icon={<Lock size={18} />} label="Private Info" />
                {canEditSalary && (
                    <TabButton active={activeTab === 'salary'} onClick={() => setActiveTab('salary')} icon={<DollarSign size={18} />} label="Salary Settings" />
                )}
            </div>

            {/* Content Area */}
            <div className="card">
                {activeTab === 'public' && (
                    <form onSubmit={handleUpdateProfile}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input disabled={!canEditProfile} value={employee.name || ''} onChange={e => setEmployee({ ...employee, name: e.target.value })} className="input" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">About Me</label>
                                <textarea disabled={!canEditProfile} value={employee.about || ''} onChange={e => setEmployee({ ...employee, about: e.target.value })} className="input" style={{ minHeight: '100px' }} placeholder="Short bio..." />
                            </div>
                        </div>
                        {canEditProfile && <button type="submit" className="btn btn-primary"><Save size={16} /> Save Changes</button>}
                    </form>
                )}

                {activeTab === 'salary' && canEditSalary && (
                    <form onSubmit={handleUpdateSalary}>
                        <div className="mb-8">
                            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Briefcase size={20} /> Wage Structure
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                                <SalaryInput label="Basic Salary" value={salary.basic_salary} onChange={v => setSalary({ ...salary, basic_salary: v })} />
                                <SalaryInput label="HRA" value={salary.hra} onChange={v => setSalary({ ...salary, hra: v })} />
                                <SalaryInput label="Standard Allowance" value={salary.standard_allowance} onChange={v => setSalary({ ...salary, standard_allowance: v })} />
                                <SalaryInput label="Performance Bonus" value={salary.performance_bonus} onChange={v => setSalary({ ...salary, performance_bonus: v })} />
                                <SalaryInput label="LTA" value={salary.lta} onChange={v => setSalary({ ...salary, lta: v })} />
                                <SalaryInput label="Fixed Allowance" value={salary.fixed_allowance} onChange={v => setSalary({ ...salary, fixed_allowance: v })} />
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--color-danger)', marginBottom: '1rem' }}>Deductions</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                                <SalaryInput label="PF Contribution" value={salary.pf_contribution} onChange={v => setSalary({ ...salary, pf_contribution: v })} />
                                <SalaryInput label="Professional Tax" value={salary.professional_tax} onChange={v => setSalary({ ...salary, professional_tax: v })} />
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                            <button type="submit" className="btn btn-primary"><Save size={16} /> Update Salary Structure</button>
                        </div>
                    </form>
                )}

                {activeTab === 'private' && (
                    <div className="text-center p-6 text-gray-500">Private information (Address, Bank Details) would go here.</div>
                )}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }) {
    return (
        <button onClick={onClick} className={`tab-btn ${active ? 'active' : ''}`}>
            {icon} {label}
        </button>
    );
}

function SalaryInput({ label, value, onChange }) {
    return (
        <div className="form-group">
            <label className="form-label">{label}</label>
            <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '0.75rem', top: '0.75rem', color: 'var(--color-text-muted)' }}>₹</span>
                <input
                    type="number"
                    value={value || ''}
                    onChange={e => onChange(parseFloat(e.target.value) || 0)}
                    className="input"
                    style={{ paddingLeft: '2rem' }}
                    placeholder="0.00"
                />
            </div>
        </div>
    );
}
