const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 150 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 3000 },
};

/**
 * Normalizes a string input by trimming whitespace and stripping control characters.
 * @param {unknown} value
 * @returns {string}
 */
const sanitizeText = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
};

/**
 * Validates and sanitizes POST /api/contact request body before hitting controller.
 */
const validateContact = (req, res, next) => {
  const body = req.body || {};

  const name = sanitizeText(body.name);
  const email = sanitizeText(body.email).toLowerCase();
  const subject = sanitizeText(body.subject);
  const message = sanitizeText(body.message);

  const errors = [];

  if (!name) {
    errors.push({ field: 'name', message: 'Name is required.' });
  } else if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) {
    errors.push({
      field: 'name',
      message: `Name must be between ${LIMITS.name.min} and ${LIMITS.name.max} characters.`,
    });
  }

  if (!email) {
    errors.push({ field: 'email', message: 'Email address is required.' });
  } else if (email.length > LIMITS.email.max || !STRICT_EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!subject) {
    errors.push({ field: 'subject', message: 'Subject is required.' });
  } else if (subject.length < LIMITS.subject.min || subject.length > LIMITS.subject.max) {
    errors.push({
      field: 'subject',
      message: `Subject must be between ${LIMITS.subject.min} and ${LIMITS.subject.max} characters.`,
    });
  }

  if (!message) {
    errors.push({ field: 'message', message: 'Message is required.' });
  } else if (message.length < LIMITS.message.min || message.length > LIMITS.message.max) {
    errors.push({
      field: 'message',
      message: `Message must be between ${LIMITS.message.min} and ${LIMITS.message.max} characters.`,
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0].message,
      errors,
    });
  }

  req.body = { name, email, subject, message };
  return next();
};

module.exports = validateContact;
