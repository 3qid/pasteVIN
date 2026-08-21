const { z } = require('zod');

const signupSchema = z.object({
  username: z.string().min(1).max(50).optional(),
  email: z.string().email('Invalid email format.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format.'),
  password: z.string().min(1, 'Password is required.'),
});

const googleLoginSchema = z.object({
  idToken: z.string().min(1, 'Google ID token is required.'),
});

const vinSearchSchema = z.object({
  vin: z.string().length(17, 'VIN must be exactly 17 characters.'),
});

const addCreditsSchema = z.object({
  amount: z.number().int().positive('Amount must be a positive integer.'),
});

const noteSchema = z.object({
  userNote: z.string().nullable(),
});

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message);
      return res.status(400).json({ error: errors[0], details: errors });
    }
    req.body = result.data;
    next();
  };
}

function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message);
      return res.status(400).json({ error: errors[0], details: errors });
    }
    req.params = result.data;
    next();
  };
}

module.exports = {
  validate,
  validateParams,
  signupSchema,
  loginSchema,
  googleLoginSchema,
  vinSearchSchema,
  addCreditsSchema,
  noteSchema,
};
