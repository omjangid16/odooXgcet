import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        companyName: '',
        role: 'Admin', // Default to Admin as per "Create Account" context
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                alert('Registration successful! Please login.');
                navigate('/login');
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (err) {
            setError('Network error. Is the server running?');
        }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-gray-50">
            <div className="card w-full" style={{ padding: '2rem', maxWidth: '500px' }}>
                <h1 className="text-center mb-6" style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>Sign Up for Dayflow</h1>

                {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="w-full md:flex-1">
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Company Name</label>
                            <input type="text" placeholder="Acme Inc." className="input" onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} required />
                        </div>
                        <div className="w-full md:w-auto" style={{ minWidth: '140px' }}>
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Role</label>
                            <select className="input" onChange={(e) => setFormData({ ...formData, role: e.target.value })} value={formData.role}>
                                <option value="Admin">Admin</option>
                                <option value="HR">HR Officer</option>
                                <option value="Employee">Employee</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Full Name</label>
                        <input type="text" placeholder="John Doe" className="input" onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="w-full md:flex-1">
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Email</label>
                            <input type="email" placeholder="you@company.com" className="input" onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                        </div>
                        <div className="w-full md:flex-1">
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Phone</label>
                            <input type="text" placeholder="+1 (555) 000-0000" className="input" onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="w-full md:flex-1">
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Password</label>
                            <input type="password" placeholder="••••••••" className="input" onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                        </div>
                        <div className="w-full md:flex-1">
                            <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>Confirm Password</label>
                            <input type="password" placeholder="••••••••" className="input" onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} required />
                        </div>
                    </div>

                    <button className="btn btn-primary w-full mt-4" type="submit">Sign Up</button>

                    <div className="text-center" style={{ marginTop: '0.5rem' }}>
                        <a href="/login" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.9rem' }}>Already have an account? Sign In</a>
                    </div>
                </form>
            </div>
        </div>
    );
}
