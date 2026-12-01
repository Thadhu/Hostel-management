import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Complaint = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        complaint_type: 'Maintenance',
        description: ''
    });
    const [image, setImage] = useState(null); // State for file
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const token = localStorage.getItem('token');

        // Create FormData object
        const data = new FormData();
        data.append('complaint_type', formData.complaint_type);
        data.append('description', formData.description);
        if (image) {
            data.append('image', image);
        }

        try {
            await axios.post('/api/student/complaint', data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data' // Important for file upload
                }
            });
            alert('Complaint submitted successfully!');
            navigate('/student/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to submit complaint.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', marginTop: '40px' }}>
            <div className="glass card" style={{ maxWidth: '600px', width: '100%' }}>
                <h2 style={{ textAlign: 'center', color: 'var(--primary-color)' }}>Report an Issue</h2>
                <p style={{ textAlign: 'center', marginBottom: '20px' }}>Submit a complaint regarding hostel facilities</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Complaint Type</label>
                        <select name="complaint_type" value={formData.complaint_type} onChange={handleChange} required>
                            <option value="Maintenance">Maintenance (Plumbing/Electrical)</option>
                            <option value="Cleanliness">Cleanliness</option>
                            <option value="Noise">Noise / Disturbance</option>
                            <option value="Security">Security Issue</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                            placeholder="Please describe the issue in detail..."
                            required
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label>Attach Image (Optional)</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-secondary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit Complaint'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Complaint;
