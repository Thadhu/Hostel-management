import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        registration_number: '',
        full_name: '',
        email: '',
        phone: '',
        faculty: '',
        gender: 'Male',
        address: '',
        guardian_name: '',
        guardian_phone: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await axios.post('/api/student/register', formData);
            alert('Registration successful! Please login.');
            navigate('/student/login');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="glass login-card" style={{ maxWidth: '500px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
                    Student Registration
                </h2>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Registration Number</label>
                        <input type="text" name="registration_number" value={formData.registration_number} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Phone</label>
                        <input type="text" name="phone" value={formData.phone} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Faculty</label>
                        <select name="faculty" value={formData.faculty} onChange={handleChange} required>
                            <option value="">Select Faculty</option>
                            <option value="FAS">Faculty of Applied Sciences</option>
                            <option value="FMC">Faculty of Management and Commerce</option>
                            <option value="FAC">Faculty of Arts and Culture</option>
                            <option value="FE">Faculty of Engineering</option>
                            <option value="FT">Faculty of Technology</option>
                            <option value="FIA">Faculty of Islamic Studies and Arabic Language</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Gender</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} required>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Home Address</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} required rows="3" style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}></textarea>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="form-group">
                            <label>Guardian Name</label>
                            <input type="text" name="guardian_name" value={formData.guardian_name} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Guardian Contact</label>
                            <input type="text" name="guardian_phone" value={formData.guardian_phone} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '10px' }}
                        disabled={loading}
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
                    <p>Already have an account? <Link to="/student/login" style={{ color: 'var(--secondary-color)', fontWeight: 'bold' }}>Login Here</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Register;
