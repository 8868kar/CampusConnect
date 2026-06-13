import { useState, useEffect } from 'react';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/AuthModal';

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const date = new Date();
  date.setHours(h, m, 0);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

const Dashboard = () => {
  const { user, googleLogin } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (user && user.role === 'user') {
      fetchRegistrations(user.email);
    } else {
      setRegistrations([]);
    }
  }, [user]);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await googleLogin(credentialResponse.credential);
    } catch (error) {
      alert('Google Login failed: ' + error.message);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email) return;
    localStorage.setItem('participantEmail', email);
    setLoggedInEmail(email);
    fetchRegistrations(email);
  };

  const fetchRegistrations = async (userEmail) => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/registrations/my/${userEmail}`);
      setRegistrations(data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCertificate = async (regId) => {
    try {
      const { data } = await axios.get(`/api/registrations/${regId}/certificate`);
      
      // Simple frontend certificate generator via HTML
      const printWindow = window.open('', '', 'width=800,height=600');
      printWindow.document.write(`
        <html>
          <head>
            <title>Certificate of Attendance</title>
            <style>
              body { font-family: sans-serif; text-align: center; padding: 50px; background: #f3f4f6; }
              .cert-box { border: 10px solid #8b5cf6; padding: 50px; background: white; }
              h1 { color: #8b5cf6; font-size: 3rem; }
              h2 { color: #333; margin: 30px 0; }
              .name { font-size: 2.5rem; color: #111827; text-decoration: underline; }
              .event { font-size: 2rem; color: #0ea5e9; font-weight: bold; margin: 20px 0; }
              .footer { margin-top: 50px; color: #666; font-size: 1rem; }
            </style>
          </head>
          <body>
            <div class="cert-box">
              <h1>Certificate of Attendance</h1>
              <h2>This is to certify that</h2>
              <div class="name">${data.name}</div>
              <h2>has successfully attended the event</h2>
              <div class="event">${data.eventTitle}</div>
              <div class="footer">
                Date: ${new Date(data.date).toLocaleDateString()}<br/>
                Certificate ID: ${data.certificateId}<br/>
                CampusConnect Platform
              </div>
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to generate certificate');
    }
  };

  return (
    <main id="main-content">
      <Helmet>
        <title>My Dashboard - CampusConnect</title>
      </Helmet>

      <div className="section-header">
        <h2 className="section-title">My Dashboard</h2>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>
        Track your events, view approval status, and download certificates.
      </p>

      {!user ? (
        <div className="card" style={{ textAlign: 'center', maxWidth: '450px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎓</div>
          <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Access Dashboard</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Sign in to view your tickets and certificates.</p>
          
          <button 
            id="dashboard-login-btn"
            className="btn" 
            style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', marginBottom: '1.5rem', borderRadius: '10px' }}
            onClick={() => setAuthModalOpen(true)}
          >
            🔑 Login / Sign Up
          </button>

          <div className="auth-divider" style={{ marginBottom: '1.5rem' }}>
            <span>or sign in with</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => alert('Login Failed')}
              shape="rectangular"
              theme="filled_black"
              size="large"
              width="280"
            />
          </div>

          <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>
              Welcome back, <span style={{ color: 'var(--primary)' }}>{user.email}</span>
            </h3>
          </div>

          {loading ? (
            <p>Loading your tickets...</p>
          ) : registrations.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>You have not registered for any events yet.</p>
          ) : (
            <div className="grid">
              {registrations.map(reg => {
                const ev = reg.eventId; // Populated from backend
                if (!ev) return null;
                const isCanceled = ev.status === 'canceled';

                return (
                  <div key={reg._id} className={`card ${isCanceled ? 'canceled' : ''}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      {isCanceled ? (
                        <span className="badge badge-danger" style={{ marginBottom: '1rem' }}>Canceled Event</span>
                      ) : reg.status === 'rejected' ? (
                        <span className="badge badge-danger" style={{ marginBottom: '1rem' }}>Registration Rejected</span>
                      ) : reg.attended ? (
                        <span className="badge badge-success" style={{ marginBottom: '1rem' }}>Attendance Verified</span>
                      ) : reg.status === 'approved' ? (
                        <span className="badge badge-primary" style={{ marginBottom: '1rem' }}>Approved - Spot Confirmed</span>
                      ) : (
                        <span className="badge" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', marginBottom: '1rem' }}>Approval Pending</span>
                      )}
                      
                      {ev.poster && <img src={ev.poster} alt={ev.title} style={{ height: '60px', width: '60px', borderRadius: '8px', margin: 0, objectFit: 'cover' }} />}
                    </div>
                    
                    <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>{ev.title}</h3>
                    
                    <div className="event-meta">
                      <div><span style={{ marginRight: '0.3rem' }}>📅</span> <b>{new Date(ev.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</b></div>
                      <div><span style={{ marginRight: '0.3rem' }}>⏰</span> {formatTime(ev.startTime)}</div>
                      <div><span style={{ marginRight: '0.3rem' }}>📍</span> {ev.location}</div>
                    </div>
                    
                    {(!isCanceled && reg.status === 'approved') && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                        <p style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem', color: reg.attended ? 'var(--success)' : 'white' }}>
                          {reg.attended ? 'TICKET SCANNED' : 'YOUR QR TICKET'}
                        </p>
                        <div className="qr-container" style={{ opacity: reg.attended ? 0.5 : 1, background: 'white', padding: '0.5rem', borderRadius: '8px' }}>
                          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=RSVP-${reg._id}`} alt="QR Ticket" style={{ display: 'block' }} />
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', letterSpacing: '1px' }}>
                          ID: #{reg._id.substring(reg._id.length - 6)}
                        </p>
                        
                        {reg.attended && (
                          <button 
                            className="btn btn-secondary" 
                            style={{ marginTop: '1rem', width: '100%' }}
                            onClick={() => handleDownloadCertificate(reg._id)}
                          >
                            🎓 Download Certificate
                          </button>
                        )}
                      </div>
                    )}

                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: 'auto' }}>
                      Booked on: {new Date(reg.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </main>
  );
};

export default Dashboard;
