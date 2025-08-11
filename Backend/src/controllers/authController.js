const bcrypt = require('bcrypt');
const crypto = require('crypto');
const validator = require('validator');
const xss = require('xss');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const Role = require('../models/Role');
const { generateAccessToken, generateRefreshToken } = require('../utils/tokens');
const { sendEmail } = require('../utils/email');
const jwt = require('jsonwebtoken');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    if (!validator.isEmail(email)) return res.status(400).json({ message: 'Invalid email' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already used' });

    const hashed = await bcrypt.hash(password, 12);
    const verifyToken = crypto.randomBytes(32).toString('hex');

    const userRoles = role ? [xss(role)] : ['client'];

    const user = await User.create({
      name: xss(name),
      email: xss(email),
      password: hashed,
      roles: userRoles,
      verifyToken
    });

    // send verification email
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email?token=${verifyToken}&email=${encodeURIComponent(user.email)}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify your email',
      html: `<p>Please verify your email by clicking <a href="${verifyUrl}">here</a></p>`
    });

    await ActivityLog.create({ user: user._id, action: 'register', ip: req.ip, userAgent: req.headers['user-agent'] });

    res.status(201).json({ message: 'Registered. Check your email to verify.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token, email } = req.query;
    if (!token || !email) return res.status(400).json({ message: 'Invalid request' });
    const user = await User.findOne({ email, verifyToken: token });
    if (!user) return res.status(400).json({ message: 'Invalid token' });
    user.isVerified = true;
    user.verifyToken = undefined;
    await user.save();
    res.json({ message: 'Email verified' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!validator.isEmail(email)) return res.status(400).json({ message: 'Invalid email' });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    if (!user.isVerified) return res.status(403).json({ message: 'Please verify your email first' });

    const payload = { id: user._id, roles: user.roles };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // store refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    await ActivityLog.create({ user: user._id, action: 'login', ip: req.ip, userAgent: req.headers['user-agent'] });
    res.json({ accessToken, user: { id: user._id, name: user.name, email: user.email, roles: user.roles } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.refresh = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Invalid token' });

    const newAccess = generateAccessToken({ id: user._id, roles: user.roles });
    const newRefresh = generateRefreshToken({ id: user._id, roles: user.roles });
    res.cookie('refreshToken', newRefresh, COOKIE_OPTIONS);
    res.json({ accessToken: newAccess });
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};

exports.logout = async (req, res) => {
  res.clearCookie('refreshToken', { path: '/' });
  res.json({ message: 'Logged out' });
};

exports.requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!validator.isEmail(email)) return res.status(400).json({ message: 'Invalid email' });
    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ message: 'If that email exists, a reset link was sent' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
    await sendEmail({
      to: email,
      subject: 'Password reset',
      html: `<p>Reset your password <a href="${resetUrl}">here</a></p>`
    });

    res.json({ message: 'If that email exists, a reset link was sent' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, email, newPassword } = req.body;
    if (!token || !email || !newPassword) return res.status(400).json({ message: 'Invalid request' });
    const user = await User.findOne({ email, resetToken: token });
    if (!user) return res.status(400).json({ message: 'Invalid token' });

    const hashed = await bcrypt.hash(newPassword, 12);
    user.password = hashed;
    user.resetToken = undefined;
    await user.save();
    res.json({ message: 'Password reset success' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
