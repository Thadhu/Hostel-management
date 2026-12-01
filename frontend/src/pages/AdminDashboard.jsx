import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [applications, setApplications] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [allocationSelections, setAllocationSelections] = useState({}); // { studentId: roomId }

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (!storedUser || !token) {
            navigate('/admin/login');
            return;
        }

        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role !== 'admin') {
            navigate('/student/login'); // Redirect if not admin
            return;
        }
        setUser(parsedUser);

        // Fetch applications
        axios.get('/api/admin/applications', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setApplications(res.data))
            .catch(err => console.error(err));

        // Fetch complaints
        axios.get('/api/admin/complaints', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setComplaints(res.data))
            .catch(err => console.error(err));

        // Fetch rooms
        axios.get('/api/admin/rooms', {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setRooms(res.data))
            .catch(err => console.error(err));

    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/admin/login');
    };

    const handleAction = (id, action) => {
        const token = localStorage.getItem('token');
        const endpoint = action === 'approve' ? '/api/admin/approve-application' : '/api/admin/reject-application';

        axios.post(endpoint, { application_id: id }, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(() => {
                // Refresh list
                setApplications(applications.map(app =>
                    app.id === id ? { ...app, application_status: action === 'approve' ? 'Approved' : 'Rejected' } : app
                ));
            })
            .catch(err => alert('Error: ' + err.message));
    };

    const handleComplaintStatus = (id, newStatus) => {
        const token = localStorage.getItem('token');
        axios.post('/api/admin/update-complaint-status', { complaint_id: id, status: newStatus }, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(() => {
                setComplaints(complaints.map(comp =>
                    comp.id === id ? { ...comp, status: newStatus } : comp
                ));
            })
            .catch(err => alert('Error: ' + err.message));
    };

    const handleAllocate = (studentId, applicationId) => {
        const roomId = allocationSelections[studentId];
        if (!roomId) {
            alert("Please select a room first.");
            return;
        }

        const token = localStorage.getItem('token');
        axios.post('/api/admin/allocate-room', { student_id: studentId, room_id: roomId }, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => {
                alert(res.data.message);
                // Update local state to reflect allocation
                const selectedRoom = rooms.find(r => r.id == roomId);
                setApplications(applications.map(app =>
                    app.id === applicationId ? {
                        ...app,
                        allocated_room_id: roomId,
                        allocated_room_number: selectedRoom ? selectedRoom.room_number : ' Assigned'
                    } : app
                ));
                // Decrease available beds locally or refetch
                setRooms(rooms.map(r => r.id == roomId ? { ...r, available_beds: r.available_beds - 1 } : r));
            })
            .catch(err => alert('Error: ' + err.message));
    };

    if (!user) return <div>Loading...</div>;

    return (
        <div className="container">
            <div className="glass" style={{ padding: '2rem', marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2>Admin Dashboard</h2>
                    <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
                </div>

                {/* Applications Section */}
                <div style={{ marginTop: '2rem' }}>
                    <h3>Hostel Applications</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--primary-color)', color: 'white', textAlign: 'left' }}>
                                    <th style={{ padding: '10px' }}>Student</th>
                                    <th style={{ padding: '10px' }}>Reg. No</th>
                                    <th style={{ padding: '10px' }}>Block</th>
                                    <th style={{ padding: '10px' }}>Type</th>
                                    <th style={{ padding: '10px' }}>Status</th>
                                    <th style={{ padding: '10px' }}>Address & Guardian</th>
                                    <th style={{ padding: '10px' }}>Allocation</th>
                                    <th style={{ padding: '10px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applications.map(app => (
                                    <tr key={app.id} style={{ borderBottom: '1px solid #ddd' }}>
                                        <td style={{ padding: '10px' }}>{app.full_name}</td>
                                        <td style={{ padding: '10px' }}>{app.registration_number}</td>
                                        <td style={{ padding: '10px' }}>{app.hostel_block}</td>
                                        <td style={{ padding: '10px' }}>{app.room_type}</td>
                                        <td style={{ padding: '10px' }}>
                                            <span style={{
                                                padding: '5px 10px',
                                                borderRadius: '15px',
                                                backgroundColor: app.application_status === 'Approved' ? '#d4edda' :
                                                    app.application_status === 'Rejected' ? '#f8d7da' : '#fff3cd',
                                                color: app.application_status === 'Approved' ? '#155724' :
                                                    app.application_status === 'Rejected' ? '#721c24' : '#856404'
                                            }}>
                                                {app.application_status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px' }}>
                                            <div style={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap', maxWidth: '200px' }}>
                                                <strong>Addr:</strong> {app.address || 'N/A'}<br />
                                                <strong>Guardian:</strong> {app.guardian_name || 'N/A'}<br />
                                                <strong>Contact:</strong> {app.guardian_phone || 'N/A'}
                                            </div>
                                        </td>
                                        <td style={{ padding: '10px' }}>
                                            {app.allocated_room_id ? (
                                                <span style={{ fontWeight: 'bold', color: 'green' }}>Room {app.allocated_room_number}</span>
                                            ) : app.application_status === 'Approved' ? (
                                                <div style={{ display: 'flex', gap: '5px' }}>
                                                    <select
                                                        style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc', maxWidth: '100px' }}
                                                        value={allocationSelections[app.student_id] || ''}
                                                        onChange={(e) => setAllocationSelections({ ...allocationSelections, [app.student_id]: e.target.value })}
                                                    >
                                                        <option value="">Select Room</option>
                                                        {rooms.filter(r => r.available_beds > 0).map(room => (
                                                            <option key={room.id} value={room.id}>{room.hostel_block} - {room.room_number} ({room.room_type})</option>
                                                        ))}
                                                    </select>
                                                    <button
                                                        onClick={() => handleAllocate(app.student_id, app.id)}
                                                        style={{ backgroundColor: '#007bff', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer' }}
                                                    >
                                                        Assign
                                                    </button>
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td style={{ padding: '10px' }}>
                                            {app.application_status === 'Pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleAction(app.id, 'approve')}
                                                        style={{ marginRight: '5px', backgroundColor: 'green', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer' }}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(app.id, 'reject')}
                                                        style={{ backgroundColor: 'red', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer' }}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {applications.length === 0 && <p style={{ padding: '20px', textAlign: 'center' }}>No applications found.</p>}
                    </div>
                </div>

                {/* Complaints Section */}
                <div style={{ marginTop: '3rem', borderTop: '1px solid #ddd', paddingTop: '2rem' }}>
                    <h3>Hostel Issues & Complaints</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--secondary-color)', color: 'white', textAlign: 'left' }}>
                                    <th style={{ padding: '10px' }}>Type</th>
                                    <th style={{ padding: '10px' }}>Description</th>
                                    <th style={{ padding: '10px' }}>Attachment</th>
                                    <th style={{ padding: '10px' }}>Student</th>
                                    <th style={{ padding: '10px' }}>Date</th>
                                    <th style={{ padding: '10px' }}>Status</th>
                                    <th style={{ padding: '10px' }}>Update Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map(comp => (
                                    <tr key={comp.id} style={{ borderBottom: '1px solid #ddd' }}>
                                        <td style={{ padding: '10px', fontWeight: 'bold' }}>{comp.complaint_type}</td>
                                        <td style={{ padding: '10px', maxWidth: '300px' }}>{comp.description}</td>
                                        <td style={{ padding: '10px' }}>
                                            {comp.image_path ? (
                                                <a href={`http://localhost:8000/${comp.image_path}`} target="_blank" rel="noopener noreferrer" style={{ color: 'blue', textDecoration: 'underline' }}>View Image</a>
                                            ) : '-'}
                                        </td>
                                        <td style={{ padding: '10px' }}>{comp.full_name}<br /><small>{comp.registration_number}</small></td>
                                        <td style={{ padding: '10px' }}>{new Date(comp.created_at).toLocaleDateString()}</td>
                                        <td style={{ padding: '10px' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                backgroundColor: comp.status === 'Resolved' ? '#d4edda' :
                                                    comp.status === 'In Progress' ? '#cce5ff' :
                                                        comp.status === 'Pending' ? '#fff3cd' : '#f8f9fa',
                                                color: comp.status === 'Resolved' ? '#155724' :
                                                    comp.status === 'In Progress' ? '#004085' :
                                                        comp.status === 'Pending' ? '#856404' : '#6c757d'
                                            }}>
                                                {comp.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px' }}>
                                            <select
                                                value={comp.status}
                                                onChange={(e) => handleComplaintStatus(comp.id, e.target.value)}
                                                style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Resolved">Resolved</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {complaints.length === 0 && <p style={{ padding: '20px', textAlign: 'center' }}>No complaints found.</p>}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
