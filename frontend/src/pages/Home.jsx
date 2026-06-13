import { useState, useEffect } from 'react';
import axios from 'axios';
import EventCard from '../components/EventCard';
import { Helmet } from 'react-helmet-async';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [locations, setLocations] = useState([]);
  const [filters, setFilters] = useState({ search: '', date: '', location: '' });

  useEffect(() => {
    fetchEvents();
    fetchLocations();
  }, [filters]);

  const fetchEvents = async () => {
    try {
      let query = '?';
      if (filters.search) query += `search=${filters.search}&`;
      if (filters.date) query += `date=${filters.date}&`;
      if (filters.location) query += `location=${filters.location}&`;
      
      const { data } = await axios.get(`/api/events${query}`);
      // Show only active events for normal users by default unless otherwise needed
      setEvents(data.filter(e => e.status !== 'canceled'));
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const { data } = await axios.get('/api/events/locations');
      setLocations(data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  return (
    <main id="main-content">
      <Helmet>
        <title>CampusConnect - Discover Events</title>
        <meta name="description" content="Discover and register for the latest college events, hackathons, and fests." />
      </Helmet>

      <div className="hero">
        <h1>Discover Campus Events</h1>
        <p>Your centralized hub to find, register, and track the most exciting upcoming workshops, hackathons, and fests happening at our college.</p>
        <button 
          className="btn" 
          style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '12px' }}
          onClick={() => document.getElementById('events-section').scrollIntoView({ behavior: 'smooth' })}
        >
          Explore Now
        </button>
      </div>

      <div className="section-header" id="events-section">
        <h2 className="section-title">Upcoming Events</h2>
      </div>

      <div className="filters-bar">
        <input 
          type="text" 
          placeholder="Search by event name..." 
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <input 
          type="date" 
          title="Filter by date"
          value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
        />
        <select 
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
        >
          <option value="">All Locations</option>
          {locations.map((loc, i) => (
            <option key={i} value={loc}>{loc}</option>
          ))}
        </select>
        <button 
          className="btn btn-secondary" 
          style={{ padding: '0.6rem 1rem' }}
          onClick={() => setFilters({ search: '', date: '', location: '' })}
        >
          Clear
        </button>
      </div>

      <div className="grid">
        {events.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', gridColumn: '1/-1' }}>No active events match your filters.</p>
        ) : (
          events.map(event => (
            <EventCard key={event._id} event={event} />
          ))
        )}
      </div>
    </main>
  );
};

export default Home;
