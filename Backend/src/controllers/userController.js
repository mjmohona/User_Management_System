const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password -resetToken -verifyToken');
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  const user = await User.findById(req.user._id);
  user.name = name;
  await user.save();
  await ActivityLog.create({ user: user._id, action: 'update-profile', ip: req.ip, userAgent: req.headers['user-agent'] });
  res.json({ message: 'Profile updated', user: { id: user._id, name: user.name, email: user.email } });
};

// admin-only: list users
exports.listUsers = async (req, res) => {
  const users = await User.find().select('-password -resetToken -verifyToken');
  res.json(users);
};

// admin-only: change roles
exports.updateUserRoles = async (req, res) => {
  const { userId } = req.params;
  const { roles } = req.body;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'Not found' });
  user.roles = roles;
  await user.save();
  await ActivityLog.create({ user: req.user._id, action: `update-roles:${userId}`, ip: req.ip, userAgent: req.headers['user-agent'] });
  res.json({ message: 'Roles updated' });
};

// get activity logs (admin)
exports.getActivityLogs = async (req, res) => {
  const logs = await ActivityLog.find().populate('user', 'email name').sort({ createdAt: -1 }).limit(200);
  res.json(logs);
};
