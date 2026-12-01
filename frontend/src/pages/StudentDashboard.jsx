import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [applicationStatus, setApplicationStatus] = useState(null);
    const [roomDetails, setRoomDetails] = useState(null);
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (!storedUser || !token) {
            navigate('/student/login');
            return;
        }

        setUser(JSON.parse(storedUser));

        // Fetch application status
        axios.get('/api/student/application-status', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setApplicationStatus(res.data))
            .catch(err => console.error(err));

        // Fetch room details
        axios.get('/api/student/room-details', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setRoomDetails(res.data))
            .catch(err => console.error("Room details error:", err));

        // Fetch complaints
        axios.get('/api/student/get-complaints', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setComplaints(res.data))
            .catch(err => console.error("Complaints error:", err));

    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/student/login');
    };

    if (!user) return <div>Loading...</div>;

    return (
        <div className="container">
            <div className="glass" style={{ padding: '2rem', marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2>Student Dashboard</h2>
                    <div>
                        <button onClick={() => navigate('/student/complaint')} className="btn btn-secondary" style={{ marginRight: '10px', backgroundColor: '#e74c3c' }}>Report Issue</button>
                        <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
                    </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                    <h3>Welcome, {user.name}</h3>
                    <p>Registration Number: {user.registration_number}</p>
                </div>

                <div className="card" style={{ marginTop: '2rem' }}>
                    <h4>Hostel Application Status</h4>
                    {applicationStatus && applicationStatus.id ? (
                        <div>
                            <p><strong>Status:</strong> <span style={{
                                color: applicationStatus.application_status === 'Approved' ? 'green' :
                                    applicationStatus.application_status === 'Rejected' ? 'red' : 'orange',
                                fontWeight: 'bold'
                            }}>{applicationStatus.application_status}</span></p>
                            {applicationStatus.hostel_block && <p><strong>Block:</strong> {applicationStatus.hostel_block}</p>}
                            {applicationStatus.room_type && <p><strong>Room Type:</strong> {applicationStatus.room_type}</p>}
                        </div>
                    ) : (
                        <p>You have not submitted a hostel application yet.</p>
                    )}
                    <button className="btn btn-success" style={{ marginTop: '10px', padding: '10px 30px' }} onClick={() => navigate('/apply')}>
                        {applicationStatus && applicationStatus.id ? 'View My Application' : 'Apply Now'}
                    </button>
                </div>

                {/* Allocated Room Section */}
                {roomDetails && (
                    <div className="card" style={{ marginTop: '2rem', borderLeft: '5px solid #28a745' }}>
                        <h4 style={{ color: '#28a745' }}>Allocated Room Details</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '10px' }}>
                            <div>
                                <p><strong>Block:</strong> {roomDetails.hostel_block}</p>
                                <p><strong>Room Number:</strong> {roomDetails.room_number}</p>
                            </div>
                            <div>
                                <p><strong>Type:</strong> {roomDetails.room_type}</p>
                                <p><strong>Allocated On:</strong> {new Date(roomDetails.allocation_date).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Complaints Status Section */}
                <div style={{ marginTop: '2rem', borderTop: '1px solid #ddd', paddingTop: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Your Complaints</h3>
                        <button onClick={() => navigate('/student/complaint')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '5px 10px' }}>+ New</button>
                    </div>

                    {complaints.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--primary-color)', color: 'white', textAlign: 'left' }}>
                                    <th style={{ padding: '8px' }}>Type</th>
                                    <th style={{ padding: '8px' }}>Description</th>
                                    <th style={{ padding: '8px' }}>Date</th>
                                    <th style={{ padding: '8px' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map(comp => (
                                    <tr key={comp.id} style={{ borderBottom: '1px solid #ddd' }}>
                                        <td style={{ padding: '8px' }}>{comp.complaint_type}</td>
                                        <td style={{ padding: '8px' }}>{comp.description}</td>
                                        <td style={{ padding: '8px' }}>{new Date(comp.created_at).toLocaleDateString()}</td>
                                        <td style={{ padding: '8px' }}>
                                            <span style={{
                                                padding: '3px 8px',
                                                borderRadius: '10px',
                                                backgroundColor: comp.status === 'Resolved' ? '#d4edda' :
                                                    comp.status === 'In Progress' ? '#cce5ff' :
                                                        comp.status === 'Pending' ? '#fff3cd' : '#f8f9fa',
                                                color: comp.status === 'Resolved' ? '#155724' :
                                                    comp.status === 'In Progress' ? '#004085' :
                                                        comp.status === 'Pending' ? '#856404' : '#6c757d',
                                                fontSize: '0.85rem'
                                            }}>
                                                {comp.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p style={{ marginTop: '10px', color: '#666' }}>No complaints submitted yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
