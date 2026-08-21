const express = require('express');
const router = express.Router();
const creditsController = require('../../controllers/creditsController');
const requireAuth = require('../../middleware/requireAuth');
const { validate, addCreditsSchema } = require('../../middleware/validate');

router.get('/balance', requireAuth, creditsController.getCreditBalance);
router.get('/history', requireAuth, creditsController.getCreditHistory);
router.post('/add', requireAuth, validate(addCreditsSchema), creditsController.addCredits);

module.exports = router;
