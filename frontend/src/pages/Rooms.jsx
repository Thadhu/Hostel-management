import React from 'react';

const Rooms = () => {
    return (
        <div className="container" style={{ marginTop: '40px' }}>
            <div className="glass" style={{ padding: '40px' }}>
                <h2 style={{ color: 'var(--primary-color)', textAlign: 'center', marginBottom: '40px' }}>Rooms & Facilities</h2>

                {/* Facilities Section */}
                <div style={{ marginBottom: '50px' }}>
                    <h3 style={{ borderBottom: '2px solid var(--secondary-color)', display: 'inline-block', paddingBottom: '10px', marginBottom: '20px' }}>
                        Our Facilities
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                        {[

                            { name: 'Study Halls', icon: '📚' },
                            { name: 'Hygienic Mess', icon: '🍽️' },
                            { name: '24/7 Security', icon: '🛡️' },
                        ].map((facility, index) => (
                            <div key={index} className="card" style={{ textAlign: 'center', margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontSize: '2rem' }}>{facility.icon}</span>
                                <h4 style={{ margin: 0 }}>{facility.name}</h4>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Room Types Section */}
                <div style={{ marginBottom: '50px' }}>
                    <h3 style={{ borderBottom: '2px solid var(--secondary-color)', display: 'inline-block', paddingBottom: '10px', marginBottom: '20px' }}>
                        Accommodation Types
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
                        <div className="card">
                            <h4 style={{ color: 'var(--primary-color)' }}>Single Room</h4>
                            <p style={{ margin: '10px 0', color: '#666' }}>
                                Private accommodation aimed at research students and final years requiring a quiet environment.
                            </p>
                            <ul style={{ paddingLeft: '20px', fontSize: '0.9rem' }}>
                                <li>Single Bed & Mattress</li>
                                <li>Personal Study Table</li>
                                <li>Lockable Wardrobe</li>
                            </ul>
                        </div>
                        <div className="card">
                            <h4 style={{ color: 'var(--primary-color)' }}>Double Room</h4>
                            <p style={{ margin: '10px 0', color: '#666' }}>
                                Spacious rooms shared by two students, balancing privacy with social interaction.
                            </p>
                            <ul style={{ paddingLeft: '20px', fontSize: '0.9rem' }}>
                                <li>Two Single Beds</li>
                                <li>Separate Study Tables</li>
                                <li>Shared Wardrobes</li>
                            </ul>
                        </div>
                        <div className="card">
                            <h4 style={{ color: 'var(--primary-color)' }}>Dormitory</h4>
                            <p style={{ margin: '10px 0', color: '#666' }}>
                                Large halls accommodating 4 students. Economical and fosters a strong community spirit.
                            </p>
                            <ul style={{ paddingLeft: '20px', fontSize: '0.9rem' }}>
                                <li>Bunk Beds</li>
                                <li>Common Study Area</li>
                                <li>Individual Lockers</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Blocks Section */}
                <div>
                    <h3 style={{ borderBottom: '2px solid var(--secondary-color)', display: 'inline-block', paddingBottom: '10px', marginBottom: '20px' }}>
                        Hostel Blocks
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
                        <div className="card" style={{ borderLeft: '5px solid var(--primary-color)' }}>
                            <h4>Male Hostels</h4>
                            <ul style={{ marginTop: '10px' }}>
                                <li><strong>Block A:</strong>For Senior (2nd & 3rd Year) Students. </li>
                                <li><strong>Block B:</strong> Dedicated to First Year Students.</li>
                            </ul>
                        </div>
                        <div className="card" style={{ borderLeft: '5px solid var(--secondary-color)' }}>
                            <h4>Female Hostels</h4>
                            <ul style={{ marginTop: '10px' }}>
                                <li><strong>Block C:</strong> Dedicated to First Year Students.</li>
                                <li><strong>Block D:</strong> For Senior Students.</li>
                            </ul>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Rooms;
