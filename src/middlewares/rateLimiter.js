const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for POST /api/contact:
 * Maximum 5 requests per 15 minutes per IP address.
 */
const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many contact requests from this IP. Please try again in 15 minutes.',
  },
});

module.exports = {
  contactRateLimiter,
};
