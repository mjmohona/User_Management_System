const rateLimit = require('express-rate-limit');

module.exports = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200, // adjust for your needs
  message: 'Too many requests, try again later.'
});
