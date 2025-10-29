const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const User = require('../models/user');
const Course = require('../models/course');
const Enrollment = require('../models/enrollment');

router.get('/stats', auth, permit('ADMIN'), async (req, res, next) => {
  try {
    const [users, courses, enrollments] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments()
    ]);
    res.json({ users, courses, enrollments });
  } catch (err) { next(err); }
});

module.exports = router;
