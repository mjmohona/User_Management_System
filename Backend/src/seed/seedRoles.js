require('dotenv').config();
const mongoose = require('mongoose');
const Role = require('../models/Role');
const User = require('../models/User');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');

(async function seed(){
  try {
    await connectDB();
    const roles = ['admin', 'client', 'developer', 'moderator'];
    for (const r of roles) {
      await Role.updateOne({ name: r }, { name: r }, { upsert: true });
    }
    console.log('Roles seeded');

    // Optionally create admin user
    const adminEmail = 'admin@worldit.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      const hashed = await bcrypt.hash('Admin@123', 12);
      admin = await User.create({ name: 'Admin', email: adminEmail, password: hashed, roles: ['admin'], isVerified: true });
      console.log('Created admin user:', adminEmail, 'with password Admin@123 (change it)');
    } else {
      console.log('Admin already exists:', adminEmail);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
