const express = require('express');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/registrations
// @desc    Register for an event (public – any visitor)
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { eventId, name, email, phone, dept } = req.body;

    // Check event exists and is active
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.status === 'canceled') {
      return res.status(400).json({ message: 'This event has been canceled' });
    }

    // Check duplicate
    const existing = await Registration.findOne({ eventId, email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'You have already registered for this event with this email' });
    }

    const registration = await Registration.create({
      eventId,
      name,
      email,
      phone,
      dept
    });

    res.status(201).json(registration);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate registration' });
    }
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/registrations/my/:email
// @desc    Get all registrations for a given email (participant dashboard)
// @access  Public
router.get('/my/:email', async (req, res) => {
  try {
    const registrations = await Registration.find({
      email: req.params.email.toLowerCase()
    }).populate('eventId');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/registrations/event/:eventId
// @desc    Get all registrations for a specific event (admin)
// @access  Private/Admin
router.get('/event/:eventId', protect, adminOnly, async (req, res) => {
  try {
    const registrations = await Registration.find({ eventId: req.params.eventId });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/registrations
// @desc    Get all registrations (admin)
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const registrations = await Registration.find().populate('eventId');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/registrations/:id/attend
// @desc    Mark a registration as attended (QR scan or manual)
// @access  Private/Admin
router.put('/:id/attend', protect, adminOnly, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.attended) {
      return res.status(400).json({
        message: 'Already marked as attended',
        registration
      });
    }

    registration.attended = true;
    registration.attendanceDate = new Date();
    await registration.save();

    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/registrations/:id/status
// @desc    Update registration status (approve/reject)
// @access  Private/Admin
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const registration = await Registration.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/registrations/:id/certificate
// @desc    Get certificate data (if attended)
// @access  Public
router.get('/:id/certificate', async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('eventId');
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    if (!registration.attended) {
      return res.status(400).json({ message: 'Cannot generate certificate without attendance' });
    }

    res.json({
      name: registration.name,
      eventTitle: registration.eventId.title,
      date: registration.attendanceDate,
      certificateId: `CERT-${registration._id.toString().slice(-8).toUpperCase()}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/registrations/:id
// @desc    Remove a registration (admin)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const registration = await Registration.findByIdAndDelete(req.params.id);
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    res.json({ message: 'Registration removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
