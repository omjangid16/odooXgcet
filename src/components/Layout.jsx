import { useNavigate, Outlet, NavLink } from 'react-router-dom';
import { LogOut, User, Menu, X, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Layout() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user.role || 'Employee';
    const [showMenu, setShowMenu] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Theme State
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
        if (showMenu) setShowMenu(false); // Close profile menu if open
    };

    const NavLinks = ({ mobile = false }) => (
        <nav className={mobile ? "flex flex-col gap-4 p-4" : "nav-links hidden md:flex"}>
            <NavLink
                to="/dashboard"
                onClick={() => mobile && setIsMobileMenuOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${mobile ? 'w-full py-3 text-lg border-b border-gray-100' : ''}`}
            >
                Dashboard
            </NavLink>
            <NavLink
                to="/employees"
                onClick={() => mobile && setIsMobileMenuOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${mobile ? 'w-full py-3 text-lg border-b border-gray-100' : ''}`}
            >
                Employees
            </NavLink>
            <NavLink
                to="/attendance"
                onClick={() => mobile && setIsMobileMenuOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${mobile ? 'w-full py-3 text-lg border-b border-gray-100' : ''}`}
            >
                Attendance
            </NavLink>
            <NavLink
                to="/leaves"
                onClick={() => mobile && setIsMobileMenuOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${mobile ? 'w-full py-3 text-lg border-b border-gray-100' : ''}`}
            >
                Time Off
            </NavLink>
        </nav>
    );

    return (
        <div className="layout">
            {/* Top Navigation Bar */}
            <header className="navbar relative z-50">
                <div className="flex items-center gap-4 md:gap-8 h-full">
                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-1 text-gray-600 focus:outline-none"
                        onClick={toggleMobileMenu}
                        style={{ background: 'none', border: 'none' }}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>

                    {/* Brand */}
                    <div className="nav-brand">
                        <div className="nav-logo">D</div>
                        <span className="hidden xs:block">Dayflow</span>
                    </div>

                    {/* Desktop Navigation */}
                    <NavLinks />
                </div>

                {/* Right Side Actions */}
                <div className="flex items-center gap-4 md:gap-6">
                    {/* Search Bar - hidden on mobile, visible on desktop */}
                    <div className="search-container hidden md:block" style={{ width: '240px' }}>
                        {/* Search icon logic handled in CSS or could vary */}
                    </div>

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full transition-colors border-none cursor-pointer text-gray-500 hover:text-gray-700"
                        style={{ backgroundColor: 'transparent' }}
                        title="Toggle Theme"
                    >
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    {/* User Avatar & Menu */}
                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="flex items-center gap-2 cursor-pointer border-none p-0"
                            style={{ backgroundColor: 'transparent' }}
                        >
                            <div className="text-gray-700">
                                <User size={24} />
                            </div>
                            <div className="text-left hidden md:block">
                                <p className="text-sm font-medium text-gray-700">Profile</p>
                            </div>
                        </button>

                        {/* Dropdown Menu */}
                        {showMenu && (
                            <div className="card absolute right-0 mt-3 w-72 p-0 z-50 overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-200" style={{ padding: 0, border: '1px solid var(--color-border)' }}>
                                {/* Dropdown Header */}
                                <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
                                    <p className="font-bold text-gray-900 truncate" style={{ fontSize: '1rem' }}>{user.name}</p>
                                    <p className="text-sm text-gray-500 truncate">{user.email}</p>
                                </div>

                                {/* Dropdown Items */}
                                <div className="py-2">
                                    <button
                                        onClick={() => { navigate('/profile'); setShowMenu(false); }}
                                        className="w-full text-left px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors border-none bg-white cursor-pointer"
                                    >
                                        <User size={18} className="text-gray-400" />
                                        <span>Edit Profile</span>
                                    </button>

                                    <div className="h-px bg-gray-100 my-1 mx-0"></div>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-5 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors border-none bg-white cursor-pointer font-medium"
                                    >
                                        <LogOut size={18} />
                                        <span>Log Out</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="md:hidden absolute top-[64px] left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-40 animate-in slide-in-from-top-2 duration-200"
                    style={{ maxHeight: 'calc(100vh - 64px)', overflowY: 'auto' }}
                >
                    <NavLinks mobile={true} />
                </div>
            )}

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
