const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  roles: [{ type: String, default: 'client' }], // store role names
  isVerified: { type: Boolean, default: false },
  resetToken: { type: String },
  verifyToken: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
