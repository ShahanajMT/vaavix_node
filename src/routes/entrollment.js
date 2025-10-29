const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const service = require('../services/enrollmentService');

router.post('/courses/:id/enroll', auth, permit('STUDENT'), async (req, res, next) => {
  try {
    const data = await service.enroll(req.user.sub, req.params.id);
    res.json(data);
  } catch (err) { next(err); }
});

router.get('/students/:id/enrollments', auth, permit('STUDENT','ADMIN'), async (req, res, next) => {
  try {
    const data = await service.listForStudent(req.params.id);
    res.json(data);
  } catch (err) { next(err); }
});

module.exports = router;
