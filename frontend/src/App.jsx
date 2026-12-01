import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Register from './pages/Register';
import HostelApplication from './pages/HostelApplication';
import Rooms from './pages/Rooms';
import Complaint from './pages/Complaint';

const Home = () => {
    const userStr = localStorage.getItem('user');
    let user = null;
    try {
        user = userStr ? JSON.parse(userStr) : null;
    } catch (e) { }

    return (
        <div className="container">
            <div className="hero" style={{
                textAlign: 'center',
                padding: '80px 0',
                background: 'url(/uni.png) no-repeat center center',
                backgroundSize: 'cover',
                borderRadius: '15px',
                color: 'white',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 33, 71, 0.7)', pointerEvents: 'none' }}></div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ color: 'white', fontSize: '3rem', marginBottom: '1rem', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>SEUSL Hostel Management</h1>
                    <p style={{ fontSize: '1.2rem', margin: '20px 0', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
                        Secure, convenient, and efficient hostel accommodation services for our students.
                    </p>
                </div>
                <div style={{
                    display: 'flex',
                    gap: '20px',
                    justifyContent: 'center',
                    marginTop: '40px',
                    position: 'relative',
                    zIndex: 10
                }}>
                    {user ? (
                        <>
                            <Link to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} className="btn btn-primary" style={{
                                minWidth: '160px',
                                padding: '12px 24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textDecoration: 'none',
                                fontWeight: 'bold'
                            }}>
                                Go to Dashboard
                            </Link>
                            {user.role === 'student' && (
                                <Link to="/apply" className="btn btn-success" style={{
                                    minWidth: '160px',
                                    padding: '12px 24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    textDecoration: 'none',
                                    fontWeight: 'bold'
                                }}>
                                    Apply Now
                                </Link>
                            )}
                        </>
                    ) : (
                        <>
                            <Link to="/student/login" className="btn btn-primary" style={{
                                minWidth: '160px',
                                padding: '12px 24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textDecoration: 'none',
                                fontWeight: 'bold'
                            }}>
                                Student Portal
                            </Link>
                            <Link to="/apply" className="btn btn-success" style={{
                                minWidth: '160px',
                                padding: '12px 24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textDecoration: 'none',
                                fontWeight: 'bold'
                            }}>
                                Apply Now
                            </Link>
                        </>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '3rem' }}>
                <div className="card glass">
                    <h3>For Students</h3>
                    <p>Apply for rooms, check allocation status, and manage payments easily online.</p>
                </div>
                <div className="card glass">
                    <h3>Facilities</h3>
                    <p>Explore our modern facilities including study areas, and recreational spaces.</p>
                </div>
                <div className="card glass">
                    <h3>Administration</h3>
                    <p>Efficient management tools for wardens and staff to oversee hostel operations.</p>
                </div>
            </div>
        </div>
    );
};

const Navbar = () => {
    const userStr = localStorage.getItem('user');
    let user = null;
    try {
        user = userStr ? JSON.parse(userStr) : null;
    } catch (e) { }

    return (
        <nav className="navbar">
            <div className="container">
                <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>SEUSL Hostel</span>
                </Link>
                <div className="navbar-nav">
                    <Link to="/">Home</Link>
                    <Link to="/rooms">Facilities</Link>
                    {user ? (
                        <>
                            {user.role === 'student' && (
                                <>
                                    <Link to="/student/dashboard">Dashboard</Link>
                                    <Link to="/apply" className="btn-success" style={{ padding: '5px 15px', borderRadius: '4px', fontWeight: 'bold' }}>Apply</Link>
                                </>
                            )}
                            {user.role === 'admin' && <Link to="/admin/dashboard">Admin Panel</Link>}
                        </>
                    ) : (
                        <>
                            <Link to="/student/login">Student</Link>
                            <Link to="/admin/login">Admin</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

const Footer = () => (
    <footer className="footer">
        <div className="container">
            <p>&copy; 2026 South Eastern University of Sri Lanka. All Rights Reserved.</p>
        </div>
    </footer>
);

// Protected Route Component
const ProtectedRoute = ({ children, role }) => {
    const location = useLocation();
    const userStr = localStorage.getItem('user');
    let user = null;

    try {
        user = userStr ? JSON.parse(userStr) : null;
    } catch (e) {
        console.error("Error parsing user from localStorage", e);
    }

    if (!user) {
        // Redirect to login but save the current location they were trying to go to
        return <Navigate to={role === 'admin' ? '/admin/login' : '/student/login'} state={{ from: location }} replace />;
    }

    if (role && user.role !== role) {
        // If they have the wrong role, redirect to their own dashboard if possible, otherwise home
        if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
        if (user.role === 'student') return <Navigate to="/student/dashboard" replace />;
        return <Navigate to="/" replace />;
    }

    return children;
};

const Contact = () => <div className="container"><h2>Contact Us</h2><p>Form coming soon...</p></div>;

function App() {
    return (
        <Router>
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
                <Navbar />
                <main style={{ flex: 1, padding: '20px 0' }}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/rooms" element={<Rooms />} />
                        <Route path="/contact" element={<Contact />} />

                        <Route path="/student/login" element={<Login role="Student" />} />
                        <Route path="/student/register" element={<Register />} />
                        <Route path="/admin/login" element={<Login role="Admin" />} />

                        <Route path="/student/dashboard" element={
                            <ProtectedRoute role="student">
                                <StudentDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/admin/dashboard" element={
                            <ProtectedRoute role="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/apply" element={
                            <ProtectedRoute role="student">
                                <HostelApplication />
                            </ProtectedRoute>
                        } />

                        <Route path="/student/complaint" element={
                            <ProtectedRoute role="student">
                                <Complaint />
                            </ProtectedRoute>
                        } />
                    </Routes>
                </main>
                <Footer />
            </div>
        </Router>
    );
}

export default App;
