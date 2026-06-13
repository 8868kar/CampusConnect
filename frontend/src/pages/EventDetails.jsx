import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Helmet } from 'react-helmet-async';

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const date = new Date();
  date.setHours(h, m, 0);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Registration Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [regData, setRegData] = useState({ name: '', email: '', phone: '', dept: '' });

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const { data } = await axios.get(`/api/events/${id}`);
      setEvent(data);
    } catch (error) {
      console.error('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/registrations', {
        eventId: event._id,
        ...regData
      });
      alert('Registration Confirmed! Your request is pending organizer approval.');
      setModalOpen(false);
      setRegData({ name: '', email: '', phone: '', dept: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Registration failed');
    }
  };

  if (loading) return <main style={{ padding: '4rem', textAlign: 'center' }}>Loading event details...</main>;
  if (!event) return <main style={{ padding: '4rem', textAlign: 'center' }}>Event not found.</main>;

  const isCanceled = event.status === 'canceled';

  return (
    <main id="main-content">
      <Helmet>
        <title>{event.title} - CampusConnect</title>
      </Helmet>

      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <button className="btn btn-secondary" style={{ marginBottom: '2rem' }} onClick={() => navigate('/')}>
          ← Back to Events
        </button>

        {event.poster && (
          <img src={event.poster} alt={event.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '16px', marginBottom: '2rem' }} />
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem' }}>
          <div style={{ flex: '1 1 500px' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--text-main)' }}>
              {event.title} {isCanceled && <span className="badge badge-danger">CANCELED</span>}
            </h1>
            
            <div className="event-meta" style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>
              <div><span style={{ marginRight: '0.5rem' }}>📅</span> <b>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</b></div>
              <div><span style={{ marginRight: '0.5rem' }}>⏰</span> {formatTime(event.startTime)} - {formatTime(event.endTime)}</div>
              <div><span style={{ marginRight: '0.5rem' }}>📍</span> {event.location}</div>
            </div>

            <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>About this Event</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: '1.05rem', whiteSpace: 'pre-wrap' }}>
                {event.description}
              </p>
            </div>

            {event.speakers && event.speakers.length > 0 && (
              <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Speakers</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {event.speakers.map((speaker, idx) => (
                    <li key={idx} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-main)' }}>{speaker.name}</strong>
                      <span style={{ color: 'var(--text-muted)' }}>{speaker.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {event.schedule && event.schedule.length > 0 && (
              <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Event Agenda</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {event.schedule.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '1.5rem' }}>
                      <div style={{ color: 'var(--primary)', fontWeight: 'bold', minWidth: '80px' }}>{formatTime(item.time)}</div>
                      <div>
                        <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '0.3rem' }}>{item.title}</strong>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ flex: '1 1 300px', position: 'sticky', top: '100px' }}>
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Ready to join?</h3>
              <button 
                className="btn" 
                style={{ width: '100%', padding: '1.2rem', fontSize: '1.1rem', opacity: isCanceled ? 0.5 : 1 }} 
                onClick={() => !isCanceled && setModalOpen(true)}
                disabled={isCanceled}
              >
                {isCanceled ? 'Event Canceled' : 'Register Now'}
              </button>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '1rem' }}>
                Note: Registration requires organizer approval.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      <div className={`modal-overlay ${modalOpen ? 'active' : ''}`}>
        <div className="modal-content">
          <button className="close-btn" onClick={() => setModalOpen(false)}>✕</button>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Secure Spot</h2>
          <p style={{ color: 'var(--primary)', marginBottom: '2rem', fontWeight: 600, fontSize: '1.1rem' }}>
            {event.title}
          </p>

          <form onSubmit={handleRegistrationSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" required value={regData.name} onChange={e => setRegData({...regData, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Academic Email</label>
              <input type="email" required value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Contact Number</label>
                <input type="tel" required value={regData.phone} onChange={e => setRegData({...regData, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input type="text" required value={regData.dept} onChange={e => setRegData({...regData, dept: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn" style={{ marginTop: '1rem', padding: '1rem', width: '100%' }}>
              Submit Request
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default EventDetails;
