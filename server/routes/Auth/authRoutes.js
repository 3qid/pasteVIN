const express = require('express');
const router = express.Router();
const authController = require('../../controllers/authController');
const requireAuth = require('../../middleware/requireAuth');
const { validate, signupSchema, loginSchema, googleLoginSchema } = require('../../middleware/validate');
const { authLimiter } = require('../../middleware/rateLimiter');

router.post('/signup', authLimiter, validate(signupSchema), authController.signup);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.get('/me', requireAuth, authController.getMe);
router.post('/logout', authController.logout);
router.post('/google', authLimiter, validate(googleLoginSchema), authController.googleLogin);

module.exports = router;
