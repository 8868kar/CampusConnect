import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import Chart from 'chart.js/auto';
import { Html5Qrcode } from 'html5-qrcode';

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const date = new Date();
  date.setHours(h, m, 0);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

const Admin = () => {
  const { user, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: 'all' });
  
  const [eventModal, setEventModal] = useState({ isOpen: false, isEditing: false });
  const [formData, setFormData] = useState({ title: '', status: 'active', date: '', startTime: '', endTime: '', location: '', description: '', poster: '', schedule: [], speakers: [] });
  
  const [participantView, setParticipantView] = useState({ isOpen: false, eventId: null, title: '' });
  const [eventRegistrations, setEventRegistrations] = useState([]);

  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // QR Scanner state
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanResult, setScanResult] = useState(null); // { success, message }
  const [isScanning, setIsScanning] = useState(false);
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchDashboardData();
    }
  }, [user, filters]);

  useEffect(() => {
    if (user && user.role === 'admin' && events.length && chartRef.current) {
      renderChart();
    }
  }, [events, registrations]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
    } catch (error) {
      alert(error.message);
    }
  };

  const fetchDashboardData = async () => {
    try {
      let query = '?';
      if (filters.search) query += `search=${filters.search}&`;
      if (filters.status !== 'all') query += `status=${filters.status}&`;
      
      const [eventsRes, regsRes] = await Promise.all([
        axios.get(`/api/events${query}`),
        axios.get('/api/registrations') // admin can get all
      ]);
      setEvents(eventsRes.data);
      setRegistrations(regsRes.data);
    } catch (error) {
      console.error('Error fetching admin data', error);
    }
  };

  const renderChart = () => {
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const labels = events.map(e => e.title.length > 20 ? e.title.substring(0, 20) + '...' : e.title);
    const dataTotal = events.map(e => registrations.filter(r => r.eventId._id === e._id).length);
    const dataAttended = events.map(e => registrations.filter(r => r.eventId._id === e._id && r.attended).length);

    const isLight = document.body.classList.contains('light-theme');

    chartInstance.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Registered',
          data: dataTotal,
          backgroundColor: 'rgba(139, 92, 246, 0.5)',
          borderColor: 'rgba(139, 92, 246, 1)',
          borderWidth: 1,
          borderRadius: 4
        }, {
          label: 'Attended (Scanned)',
          data: dataAttended,
          backgroundColor: 'rgba(16, 185, 129, 0.5)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: isLight ? '#4b5563' : '#a1a1aa' },
            grid: { color: isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.05)' }
          },
          x: {
            ticks: { color: isLight ? '#4b5563' : '#a1a1aa' },
            grid: { display: false }
          }
        },
        plugins: {
          legend: {
            labels: { color: isLight ? '#111827' : '#f8fafc' }
          }
        }
      }
    });
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      if (eventModal.isEditing) {
        await axios.put(`/api/events/${formData._id}`, formData);
        alert('Event Updated Successfully!');
      } else {
        await axios.post('/api/events', formData);
        alert('Event Published Successfully!');
      }
      setEventModal({ isOpen: false, isEditing: false });
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save event');
    }
  };

  const openCreateModal = () => {
    setFormData({ title: '', status: 'active', date: '', startTime: '', endTime: '', location: '', description: '', poster: '' });
    setEventModal({ isOpen: true, isEditing: false });
  };

  const openEditModal = (event) => {
    setFormData({ ...event });
    setEventModal({ isOpen: true, isEditing: true });
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this event and all its registrations?")) return;
    try {
      await axios.delete(`/api/events/${id}`);
      fetchDashboardData();
    } catch (error) {
      alert('Failed to delete event');
    }
  };

  const viewParticipants = async (eventId, title) => {
    try {
      const { data } = await axios.get(`/api/registrations/event/${eventId}`);
      setEventRegistrations(data);
      setParticipantView({ isOpen: true, eventId, title });
      setTimeout(() => {
        document.getElementById('participants-view').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (error) {
      alert('Failed to load participants');
    }
  };

  const setRegistrationStatus = async (regId, status) => {
    try {
      await axios.put(`/api/registrations/${regId}/status`, { status });
      fetchDashboardData();
      viewParticipants(participantView.eventId, participantView.title);
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const manualAttend = async (regId, name) => {
    if (!window.confirm(`Manually verify attendance for ${name}?`)) return;
    try {
      await axios.put(`/api/registrations/${regId}/attend`);
      fetchDashboardData();
      viewParticipants(participantView.eventId, participantView.title);
    } catch (error) {
      alert('Failed to update attendance');
    }
  };

  const removeParticipant = async (regId, name) => {
    if (!window.confirm(`Remove registration for ${name}?`)) return;
    try {
      await axios.delete(`/api/registrations/${regId}`);
      fetchDashboardData();
      viewParticipants(participantView.eventId, participantView.title);
    } catch (error) {
      alert('Failed to remove participant');
    }
  };

  // --- QR Scanner Functions ---
  const startScanner = useCallback(async () => {
    setIsScanning(true);
    setScanResult(null);
    const html5QrCode = new Html5Qrcode('qr-reader');
    html5QrCodeRef.current = html5QrCode;
    try {
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          // Stop scanner after first scan
          await html5QrCode.stop();
          setIsScanning(false);
          // Expected format: RSVP-<registrationId>
          if (!decodedText.startsWith('RSVP-')) {
            setScanResult({ success: false, message: '❌ Invalid QR code. Not a valid ticket.' });
            return;
          }
          const regId = decodedText.replace('RSVP-', '');
          try {
            await axios.put(`/api/registrations/${regId}/attend`);
            setScanResult({ success: true, message: '✅ Attendance marked successfully!' });
            fetchDashboardData();
          } catch (err) {
            const msg = err.response?.data?.message || 'Failed to mark attendance';
            setScanResult({ success: false, message: `❌ ${msg}` });
          }
        },
        () => {} // on error - ignore frame decode errors
      );
    } catch (err) {
      setIsScanning(false);
      setScanResult({ success: false, message: '❌ Could not access camera. Please allow camera permission.' });
    }
  }, []);

  const stopScanner = useCallback(async () => {
    if (html5QrCodeRef.current && isScanning) {
      try { await html5QrCodeRef.current.stop(); } catch (e) {}
    }
    setIsScanning(false);
    setScannerOpen(false);
    setScanResult(null);
    html5QrCodeRef.current = null;
  }, [isScanning]);

  // If not logged in or not admin
  if (!user || user.role !== 'admin') {
    return (
      <main id="admin-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Helmet><title>Admin Login - CampusConnect</title></Helmet>
        <div className="card" style={{ maxWidth: '420px', width: '100%', textAlign: 'center', padding: '3rem 2.5rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Organizer Auth</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2.5rem' }}>Default credentials: admin / admin123</p>
          <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label>Username</label>
              <input type="text" required placeholder="admin" value={username} onChange={e => setUsername(e.target.value)} autoFocus />
            </div>
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label>Password</label>
              <input type="password" required placeholder="password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn" style={{ width: '100%', padding: '1.1rem', fontSize: '1.05rem' }}>Enter Admin Portal</button>
          </form>
        </div>
      </main>
    );
  }

  // Admin Dashboard View
  return (
    <main id="admin-content">
      <Helmet><title>Admin Dashboard - CampusConnect</title></Helmet>

      <div className="section-header">
        <h2 className="section-title">Dashboard Overview</h2>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => { setScannerOpen(true); setScanResult(null); }} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '1.2rem' }}>📷</span> Scan QR Ticket
          </button>
          <button className="btn" onClick={openCreateModal}>
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ marginRight: '0.2rem' }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
            </svg>
            New Event
          </button>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
          <h3 style={{ fontSize: '3.5rem', fontWeight: 800, background: 'linear-gradient(135deg, #c084fc, #38bdf8)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {events.length}
          </h3>
          <p style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '1px', fontWeight: 600 }}>
            Active Events
          </p>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 2rem' }}>
          <h3 style={{ fontSize: '3.5rem', fontWeight: 800, color: 'var(--text-main)' }}>{registrations.length}</h3>
          <p style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '1px', fontWeight: 600 }}>
            Total Registrations
          </p>
        </div>
      </div>

      <div className="chart-container">
        <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Registrations per Event (Graphic Representation)</h3>
        <div style={{ position: 'relative', height: '250px' }}>
          <canvas ref={chartRef}></canvas>
        </div>
      </div>

      {participantView.isOpen && (
        <div id="participants-view" style={{ marginBottom: '5rem', animation: 'slideUp 0.5s ease-out' }}>
          <div className="section-header">
            <h3 className="section-title" style={{ fontSize: '1.5rem' }}>Registrations: <span style={{ fontWeight: 400 }}>{participantView.title}</span></h3>
            <button className="btn btn-secondary" onClick={() => setParticipantView({ isOpen: false })}>Close Table</button>
          </div>
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact Info</th>
                  <th>Department</th>
                  <th>Attendance Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {eventRegistrations.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No participants have registered for this event yet.</td></tr>
                ) : (
                  eventRegistrations.map(reg => (
                    <tr key={reg._id}>
                      <td><div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{reg.name}</div></td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        <div>{reg.email}</div>
                        <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>📞 {reg.phone}</div>
                      </td>
                      <td><span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>{reg.dept}</span></td>
                      <td>
                        {reg.attended ? <span style={{ color: 'var(--success)' }}>{new Date(reg.attendanceDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                      </td>
                      <td>
                        {reg.status === 'approved' ? (
                          reg.attended ? <span className="badge badge-success">Present</span> : <span className="badge badge-primary">Approved</span>
                        ) : reg.status === 'rejected' ? (
                          <span className="badge badge-danger">Rejected</span>
                        ) : (
                          <span className="badge" style={{ background: 'transparent', border: '1px solid var(--border)' }}>Pending</span>
                        )}
                      </td>
                      <td>
                        <div className="admin-actions">
                          {reg.status === 'pending' && (
                            <>
                              <button className="btn-icon success" title="Approve" onClick={() => setRegistrationStatus(reg._id, 'approved')}>✓</button>
                              <button className="btn-icon delete" title="Reject" onClick={() => setRegistrationStatus(reg._id, 'rejected')}>✕</button>
                            </>
                          )}
                          {(reg.status === 'approved' && !reg.attended) && (
                            <button className="btn-icon success" title="Mark Present" onClick={() => manualAttend(reg._id, reg.name)}>✅</button>
                          )}
                          <button className="btn-icon delete" title="Remove" onClick={() => removeParticipant(reg._id, reg.name)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Manage Database</h3>
      <div className="filters-bar">
        <input type="text" placeholder="Search events by name..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
          <option value="all">All Events (Active & Canceled)</option>
          <option value="active">Active Only</option>
          <option value="canceled">Canceled Only</option>
        </select>
        <button className="btn btn-secondary" style={{ padding: '0.6rem 1rem' }} onClick={() => setFilters({ search: '', status: 'all' })}>Clear Filters</button>
      </div>

      <div className="grid" style={{ marginBottom: '4rem' }}>
        {events.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', gridColumn: '1/-1' }}>No events matching your search filters.</p>
        ) : (
          events.map(ev => {
            const count = registrations.filter(r => r.eventId._id === ev._id).length;
            const isCanceled = ev.status === 'canceled';
            return (
              <div key={ev._id} className={`card ${isCanceled ? 'canceled' : ''}`} style={{ padding: '1.2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {ev.title} {isCanceled && <span className="badge badge-danger">CANCELED</span>}
                  </h3>
                  <span className="badge" style={{ background: 'rgba(14, 165, 233, 0.2)', color: 'var(--secondary)' }}>{count} Users</span>
                </div>
                
                <div className="event-meta" style={{ fontSize: '0.8rem', flexDirection: 'row', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>📅 {new Date(ev.date).toLocaleDateString()}</div>
                  <div>⏰ {formatTime(ev.startTime)}</div>
                  <div>📍 {ev.location}</div>
                </div>

                <p className="desc" style={{ fontSize: '0.85rem', lineHeight: 1.4, marginBottom: '1rem' }}>{ev.description.substring(0, 60)}...</p>
                
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                  <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }} onClick={() => viewParticipants(ev._id, ev.title)}>
                    Users Insight
                  </button>
                  <div className="admin-actions">
                    <button className="btn-icon" title="Edit/Cancel Event" onClick={() => openEditModal(ev)}>✎</button>
                    <button className="btn-icon delete" title="Delete Event" onClick={() => deleteEvent(ev._id)}>🗑</button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* QR Scanner Modal */}
      {scannerOpen && (
        <div className="modal-overlay active" onClick={(e) => { if (e.target.classList.contains('modal-overlay')) stopScanner(); }}>
          <div className="modal-content" style={{ maxWidth: '480px', textAlign: 'center' }}>
            <button className="close-btn" onClick={stopScanner}>✕</button>
            <h2 style={{ marginBottom: '0.5rem' }}>📷 QR Ticket Scanner</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>Point your camera at a participant's QR ticket to mark attendance automatically.</p>
            
            {/* QR Reader container */}
            <div id="qr-reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', background: 'var(--bg-card)', marginBottom: '1rem' }}></div>

            {scanResult && (
              <div style={{
                padding: '1rem 1.5rem',
                borderRadius: '10px',
                background: scanResult.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: `1px solid ${scanResult.success ? 'var(--success)' : 'var(--danger)'}`,
                color: scanResult.success ? 'var(--success)' : 'var(--danger)',
                fontWeight: 600,
                fontSize: '1rem',
                marginBottom: '1rem'
              }}>
                {scanResult.message}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              {!isScanning && !scanResult && (
                <button className="btn" onClick={startScanner} style={{ padding: '0.8rem 2rem' }}>▶ Start Scanner</button>
              )}
              {scanResult && (
                <button className="btn" onClick={() => { setScanResult(null); startScanner(); }} style={{ padding: '0.8rem 2rem' }}>🔄 Scan Another</button>
              )}
              <button className="btn btn-secondary" onClick={stopScanner} style={{ padding: '0.8rem 2rem' }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Event Form Modal */}
      {eventModal.isOpen && (
        <div className="modal-overlay active">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <button className="close-btn" onClick={() => setEventModal({ isOpen: false, isEditing: false })}>✕</button>
            <h2 style={{ marginBottom: '2rem' }}>{eventModal.isEditing ? 'Edit Event' : 'Create Event'}</h2>
            <form onSubmit={handleEventSubmit}>
              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label>Event Title</label>
                  <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Status</label>
                  <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="active">Active</option>
                    <option value="canceled">Canceled</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Start Time</label>
                  <input type="time" required value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>End Time</label>
                  <input type="time" required value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Physical Location Name</label>
                <input type="text" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Poster URL (Optional)</label>
                <input type="url" value={formData.poster} onChange={e => setFormData({...formData, poster: e.target.value})} placeholder="https://example.com/image.jpg" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea required rows="4" style={{ resize: 'vertical' }} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <button type="submit" className="btn" style={{ marginTop: '1rem', width: '100%', padding: '1rem' }}>
                {eventModal.isEditing ? 'Save Changes' : 'Publish Details'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default Admin;
