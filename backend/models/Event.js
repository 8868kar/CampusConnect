const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true
  },
  date: {
    type: String,
    required: [true, 'Event date is required']
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  location: {
    type: String,
    required: [true, 'Location is required']
  },
  status: {
    type: String,
    enum: ['active', 'canceled'],
    default: 'active'
  },
  poster: {
    type: String,
    default: ''
  },
  schedule: [{
    time: String,
    title: String,
    description: String
  }],
  speakers: [{
    name: String,
    role: String
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', eventSchema);
