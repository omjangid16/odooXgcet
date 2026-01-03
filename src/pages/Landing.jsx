import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Clock, Shield, Users, ChevronDown, ChevronUp } from 'lucide-react';

export default function Landing() {
    return (
        <div className="landing-page animate-fade-in bg-white" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* Navbar */}
            <nav className="flex justify-between items-center bg-white" style={{ padding: '1rem 5%', borderBottom: '1px solid var(--color-border)', position: 'sticky', top: 0, zIndex: 10 }}>
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="Dayflow Logo" style={{ width: 40, height: 40, objectFit: 'contain' }} />
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-text)', letterSpacing: '-0.5px' }}>Dayflow</span>
                </div>
                <div className="flex gap-4">
                    <Link to="/login" className="btn" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>Sign In</Link>
                    <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>Get Started</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <header style={{
                padding: '8rem 5% 6rem',
                textAlign: 'center',
                maxWidth: '100%',
                backgroundImage: 'url(/hero-bg.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative'
            }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, var(--color-surface), transparent)' }}></div>

                <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }} className="animate-slide-up">
                    <div style={{ display: 'inline-block', padding: '0.5rem 1rem', background: 'var(--color-primary-light)', color: 'var(--color-primary)', borderRadius: '50px', fontSize: '0.875rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                        New: Payroll Integration v2.0
                    </div>
                    <h1 style={{ fontSize: '4rem', fontWeight: '800', lineHeight: '1.1', marginBottom: '1.5rem', background: 'linear-gradient(to right, #4f46e5, #9333ea)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Every workday, <br /> perfectly aligned.
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--color-text-secondary)', marginBottom: '3rem', lineHeight: '1.6' }}>
                        Dayflow helps modern teams streamline attendance, manage leaves, and automate payroll in one secure, intuitive platform.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/register" className="btn btn-primary hover-scale" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
                            Start for Free <ArrowRight size={20} style={{ marginLeft: '0.5rem' }} />
                        </Link>
                        <Link to="/login" className="btn hover-scale" style={{ padding: '1rem 2rem', fontSize: '1.125rem', border: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
                            Live Demo
                        </Link>
                    </div>
                </div>
            </header>

            {/* Features Grid */}
            <section className="bg-gray-50" style={{ padding: '5rem 5%' }}>
                <div className="text-center mb-12">
                    <h2 className="hover-scale" style={{ fontSize: '2.5rem', fontWeight: 'bold', display: 'inline-block', color: 'var(--color-text)' }}>All your HR needs, sorted.</h2>
                    <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)' }}>Everything you need to manage your team, all in one place.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
                    <FeatureCard
                        icon={<Clock size={32} color="var(--color-primary)" />}
                        title="Smart Attendance"
                        desc="One-click check-in/out with location tagging and daily time logs."
                    />
                    <FeatureCard
                        icon={<Shield size={32} color="var(--color-success)" />}
                        title="Secure Payroll"
                        desc="Automated salary calculation with allowances, deductions, and secure access."
                    />
                    <FeatureCard
                        icon={<Users size={32} color="#f59e0b" />}
                        title="Employee Profiles"
                        desc="Centralized directory for all employee documents, roles, and history."
                    />
                </div>
            </section>

            {/* How it Works */}
            <section style={{ padding: '6rem 5%', maxWidth: '1000px', margin: '0 auto' }}>
                <h2 className="text-center" style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '4rem', color: 'var(--color-text)' }}>How Dayflow works for you</h2>
                <div className="flex flex-col gap-6" style={{ position: 'relative' }}>
                    {/* Simple Line Connector */}
                    <div style={{ position: 'absolute', left: '2rem', top: '0', bottom: '0', width: '2px', background: 'var(--color-border)', zIndex: -1 }}></div>

                    <Step
                        number="01"
                        title="Create your account"
                        desc="Sign up as an Admin to set up your organization or as an Employee to join one."
                    />
                    <Step
                        number="02"
                        title="Track Daily Activity"
                        desc="Employees check in daily. Admins get a real-time view of who is in and who is on leave."
                    />
                    <Step
                        number="03"
                        title="Automate Reports"
                        desc="Generate monthly payroll and attendance reports instantly."
                    />
                </div>
            </section>

            {/* FAQ Section */}
            <section className="bg-gray-100" style={{ padding: '6rem 5%' }}>
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <h2 className="text-center" style={{ fontSize: '2.25rem', fontWeight: 'bold', marginBottom: '3rem', color: 'var(--color-text)' }}>Frequently Asked Questions</h2>
                    <div className="bg-white" style={{ borderRadius: '1rem', padding: '1rem', boxShadow: 'var(--shadow-sm)' }}>
                        <FAQItem
                            question="Is Dayflow free to use?"
                            answer="Yes, Dayflow offers a free tier for small teams up to 10 employees. For larger organizations, we offer custom pricing."
                        />
                        <FAQItem
                            question="How does the attendance tracking work?"
                            answer="Employees simply log in to their dashboard and click 'Check In'. The system records the timestamp and status automatically."
                        />
                        <FAQItem
                            question="Can I export payroll data?"
                            answer="Absolutely. Admins can export monthly payroll reports as CSV or PDF formats for accounting purposes."
                        />
                        <FAQItem
                            question="Is my data secure?"
                            answer="We use industry-standard encryption for all data storage and transfer. Your employee data is safe with us."
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white" style={{ marginTop: 'auto', padding: '3rem 5%', borderTop: '1px solid var(--color-border)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                <div className="flex justify-center items-center gap-2 mb-4">
                    <img src="/logo.png" alt="Dayflow" style={{ width: 24, opacity: 0.5 }} />
                    <span style={{ fontWeight: 'bold', color: 'var(--color-text)' }}>Dayflow</span>
                </div>
                <p>© 2026 Dayflow HRMS. Built for modern teams.</p>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, desc }) {
    return (
        <div className="card hover-scale" style={{ padding: '2.5rem', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', borderRadius: '1rem' }}>
            <div className="bg-gray-100" style={{ marginBottom: '1.5rem', width: 'fit-content', padding: '0.75rem', borderRadius: '12px' }}>{icon}</div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '0.75rem', fontWeight: '700', color: 'var(--color-text)' }}>{title}</h3>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: '1.6', fontSize: '1rem' }}>{desc}</p>
        </div>
    )
}

function Step({ number, title, desc }) {
    return (
        <div className="flex gap-6 items-start hover-scale bg-white" style={{ padding: '2rem', borderRadius: '1rem', border: '1px solid var(--color-border)' }}>
            <div style={{
                fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-primary)',
                background: 'var(--color-primary-light)', width: '60px', height: '60px',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
                {number}
            </div>
            <div>
                <h4 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--color-text)' }}>{title}</h4>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', lineHeight: '1.5' }}>{desc}</p>
            </div>
        </div>
    )
}

function FAQItem({ question, answer }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="accordion-item">
            <button className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
                {question}
                {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
                <p>{answer}</p>
            </div>
        </div>
    )
}
