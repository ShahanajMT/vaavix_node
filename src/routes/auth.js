const express = require('express');
const router = express.Router();
const { registerSchema, loginSchema } = require('../validators/auth');
const authService = require('../services/authService');

router.post('/register', async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) throw error;
    const data = await authService.register(value);
    res.json(data);
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) throw error;
    const data = await authService.login(value);
    res.json(data);
  } catch (err) { next(err); }
});

module.exports = router;
