const express = require('express');
const router = express.Router();
const { searchVIN } = require('../../controllers/apiController');
const requireAuth = require('../../middleware/requireAuth');
const { validateParams, vinSearchSchema } = require('../../middleware/validate');
const { searchLimiter } = require('../../middleware/rateLimiter');

router.get('/vin/:vin', requireAuth, searchLimiter, validateParams(vinSearchSchema), searchVIN);

module.exports = router;
