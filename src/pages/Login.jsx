import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Store user info (Basic Insecure storage for MVP)
                localStorage.setItem('user', JSON.stringify(data.user));
                navigate('/dashboard');
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('Cannot connect to server.');
        }
    };

    return (
        <div className="h-screen flex items-center justify-center bg-gray-50">
            <div className="card w-full" style={{ padding: '2rem', maxWidth: '380px' }}>
                <h1 className="text-center mb-4" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Sign In</h1>
                {error && <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
                <form className="flex flex-col gap-4" onSubmit={handleLogin}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email</label>
                        <input
                            type="email"
                            placeholder="you@company.com"
                            className="input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button className="btn btn-primary w-full" type="submit">Sign In</button>
                    <div className="text-center" style={{ marginTop: '1rem' }}>
                        <a href="/register" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>Create an Account</a>
                    </div>
                </form>
            </div>
        </div>
    );
}
