import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';

const Login = ({ role }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
        identifier: '', // username or registration_number
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Determine endpoint and field names based on role
    const isStudent = role === 'Student';
    const apiEndpoint = isStudent ? '/api/student/login' : '/api/admin/login';
    const identifierLabel = isStudent ? 'Registration Number' : 'Username';
    const identifierKey = isStudent ? 'registration_number' : 'username';

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const payload = {
                [identifierKey]: formData.identifier,
                password: formData.password
            };

            const response = await axios.post(apiEndpoint, payload);

            if (response.data.token) {
                // Store token and user info
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));

                // Redirect
                let from = location.state?.from || (isStudent ? '/student/dashboard' : '/admin/dashboard');
                // If it's a location object, get the pathname
                if (typeof from === 'object' && from.pathname) {
                    from = from.pathname;
                }
                navigate(from, { replace: true });
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="glass login-card">
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
                    {role} Login
                </h2>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="identifier">{identifierLabel}</label>
                        <input
                            type="text"
                            id="identifier"
                            name="identifier"
                            value={formData.identifier}
                            onChange={handleChange}
                            placeholder={`Enter your ${identifierLabel.toLowerCase()}`}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '10px' }}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
                    {isStudent ? (
                        <p>New Student? <Link to="/student/register" style={{ color: 'var(--secondary-color)', fontWeight: 'bold' }}>Register Here</Link></p>
                    ) : (
                        <p>Forgot password? Contact system administrator.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
