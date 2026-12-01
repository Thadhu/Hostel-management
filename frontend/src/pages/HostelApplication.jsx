import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const HostelApplication = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        academic_year: new Date().getFullYear().toString(),
        hostel_block: 'Block A',
        room_type: 'Single'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Check if user is logged in
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'student') {
            navigate('/student/login');
        }
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const token = localStorage.getItem('token');

        try {
            await axios.post('/api/student/apply', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Application submitted successfully!');
            navigate('/student/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to submit application.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
            <div className="glass card" style={{ maxWidth: '600px', width: '100%' }}>
                <h2 style={{ textAlign: 'center', color: 'var(--primary-color)' }}>Hostel Application</h2>
                <p style={{ textAlign: 'center', marginBottom: '20px' }}>Apply for university accommodation</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Academic Year</label>
                        <select name="academic_year" value={formData.academic_year} onChange={handleChange} required>
                            <option value="2020">2020</option>
                            <option value="2021">2021</option>
                            <option value="2022">2022</option>
                            <option value="2023">2023</option>
                            <option value="2024">2024</option>
                            <option value="2025">2025</option>
                            <option value="2026">2026</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Preferred Hostel Block</label>
                        <select name="hostel_block" value={formData.hostel_block} onChange={handleChange} required>
                            <option value="Block A">Block A (Male)</option>
                            <option value="Block B">Block B (Male)</option>
                            <option value="Block C">Block C (Female)</option>
                            <option value="Block D">Block D (Female)</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Room Type Preference</label>
                        <select name="room_type" value={formData.room_type} onChange={handleChange} required>
                            <option value="Single">Single Room</option>
                            <option value="Double">Double Room</option>
                            <option value="Dormitory">Dormitory</option>
                        </select>
                    </div>

                    <div style={{ backgroundColor: '#e9ecef', padding: '15px', borderRadius: '5px', marginBottom: '15px', fontSize: '0.9rem' }}>
                        <strong>Note:</strong> Room allocation is subject to availability and university policy. This is just a preference.
                    </div>

                    <button
                        type="submit"
                        className="btn btn-success"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit Application'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default HostelApplication;
