const express = require('express');
const { getPortfolio, getProjects } = require('../controllers/portfolioController');
const { submitContact } = require('../controllers/contactController');
const validateContact = require('../middlewares/validateContact');
const { contactRateLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

router.get('/portfolio', getPortfolio);
router.get('/projects', getProjects);
router.post('/contact', contactRateLimiter, validateContact, submitContact);

module.exports = router;
