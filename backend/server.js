const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const User = require('./models/User');

// Load env vars
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/events', require('./routes/events'));
app.use('/api/registrations', require('./routes/registrations'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Seed default admin user if none exists
const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      await User.create({
        username: 'admin',
        email: 'admin@campusconnect.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('🌱 Default admin created → username: admin, password: admin123');
    }
  } catch (error) {
    // Silently skip if already exists
  }
};

// Seed demo events if DB is empty
const Event = require('./models/Event');
const seedEvents = async () => {
  try {
    const count = await Event.countDocuments();
    if (count === 0) {
      await Event.insertMany([
        {
          title: 'Hackathon Summit 2026',
          date: '2026-04-15',
          startTime: '09:00',
          endTime: '18:00',
          description: 'Join the premier college hackathon. Build innovative solutions, network with industry professionals, and win exciting prizes!',
          location: 'Main College Auditorium',
          status: 'active',
          poster: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
        },
        {
          title: 'Cultural Fest: Vivid Nights',
          date: '2026-05-10',
          startTime: '16:00',
          endTime: '22:00',
          description: 'A stellar night celebrating music, dance, and art. Showcase your talent on the biggest stage of the semester.',
          location: 'Open Air Theater',
          status: 'active',
          poster: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
        },
        {
          title: 'Tech Talk: The Future of AI',
          date: '2026-03-25',
          startTime: '10:00',
          endTime: '12:00',
          description: 'Guest lecture by top industry experts on AI advancements, neural networks, and the future of automation.',
          location: 'Seminar Hall 1',
          status: 'active',
          poster: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
        }
      ]);
      console.log('🌱 Demo events seeded');
    }
  } catch (error) {
    // Skip seeding errors
  }
};

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await seedAdmin();
  await seedEvents();
});
