import React from 'react';
import { useNavigate } from 'react-router-dom';

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':');
  const date = new Date();
  date.setHours(h, m, 0);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

const generateMapEmbed = (locationStr) => {
  const encoded = encodeURIComponent(locationStr);
  return `https://maps.google.com/maps?q=${encoded}&hl=en&z=14&output=embed`;
};

const EventCard = ({ event }) => {
  const isCanceled = event.status === 'canceled';
  const navigate = useNavigate();

  return (
    <div className={`card ${isCanceled ? 'canceled' : ''}`}>
      {event.poster && <img src={event.poster} className="event-poster" alt={event.title} />}
      <h3>{event.title}</h3>
      
      <div className="event-meta" style={{ marginTop: '0.5rem' }}>
          <div><span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>📅</span> <b>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</b></div>
          <div><span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>⏰</span> {formatTime(event.startTime)} - {formatTime(event.endTime)}</div>
          <div><span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>📍</span> {event.location}</div>
      </div>

      <p className="desc" style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>{event.description}</p>
      
      <div className="map-container" style={{ marginBottom: '1.5rem' }}>
          <iframe src={generateMapEmbed(event.location)} allowFullScreen="" loading="lazy" title={`Map for ${event.title}`}></iframe>
      </div>

      <button 
        className="btn" 
        style={{ width: '100%', padding: '1rem', fontSize: '1.05rem', opacity: isCanceled ? 0.5 : 1 }} 
        onClick={() => !isCanceled && navigate(`/event/${event._id}`)}
        disabled={isCanceled}
      >
          {isCanceled ? 'Canceled' : 'View Details & Register'}
      </button>
    </div>
  );
};

export default EventCard;
