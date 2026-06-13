require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/event-management').then(async () => {
  const admin = await User.findOne({ role: 'admin' });
  if (admin) {
    console.log("Found admin user! Username:", admin.username);
    admin.username = 'admin';
    admin.password = 'admin123';
    await admin.save();
    console.log("Reset admin username to 'admin' and password to 'admin123'");
  } else {
    console.log("No user with role admin found! Creating one...");
    await User.create({
      username: 'admin',
      email: 'admin@campusconnect.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log("Created admin/admin123");
  }
  process.exit();
}).catch(console.error);
