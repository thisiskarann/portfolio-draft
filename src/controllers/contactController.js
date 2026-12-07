const Message = require('../models/Message');
const { sendContactNotification } = require('../config/mailer');

/**
 * POST /api/contact
 * Persists a validated contact message in MongoDB and triggers an email notification.
 * Email delivery errors are handled gracefully so DB storage still succeeds.
 */
const submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    const savedMessage = await Message.create({
      name,
      email,
      subject,
      message,
    });

    let emailSent = false;
    let emailStatusNote = 'Notification email sent.';

    try {
      const mailResult = await sendContactNotification({
        name: savedMessage.name,
        email: savedMessage.email,
        subject: savedMessage.subject,
        message: savedMessage.message,
        createdAt: savedMessage.createdAt,
      });

      emailSent = Boolean(mailResult.sent);
      if (!emailSent && mailResult.reason) {
        emailStatusNote = mailResult.reason;
      }
    } catch (mailError) {
      console.warn('[Mailer Warning] Failed to send contact notification:', mailError.message);
      emailStatusNote = 'Message saved, but email notification could not be delivered.';
    }

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been received.',
      data: {
        id: savedMessage._id,
        createdAt: savedMessage.createdAt,
        emailSent,
        emailStatusNote,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitContact,
};
