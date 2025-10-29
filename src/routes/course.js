const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { permit } = require('../middleware/roles');
const { createCourseSchema, updateCourseSchema } = require('../validators/course');
const service = require('../services/courseService');
const Redis = require('ioredis');
const { redis } = require('../config');
const redisClient = new Redis(redis.port, redis.host);

// Cache helpers
const listKey = (p, l, s) => `courses:${p}:${l}:${s}`;
const courseKey = id => `course:${id}`;

router.post('/', auth, permit('INSTRUCTOR'), async (req, res, next) => {
  try {
    const { error, value } = createCourseSchema.validate(req.body);
    if (error) throw error;
    const course = await service.create(req.user.sub, value);
    await redisClient.flushdb();
    res.json(course);
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const p = parseInt(req.query.page || '1', 10);
    const l = parseInt(req.query.perPage || '10', 10);
    const s = req.query.search || '';
    const key = listKey(p, l, s);
    const cached = await redisClient.get(key);
    if (cached) return res.json(JSON.parse(cached));
    const result = await service.list(p, l, s);
    await redisClient.set(key, JSON.stringify(result), 'EX', 60);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const key = courseKey(req.params.id);
    const cached = await redisClient.get(key);
    if (cached) return res.json(JSON.parse(cached));
    const data = await service.get(req.params.id);
    await redisClient.set(key, JSON.stringify(data), 'EX', 60);
    res.json(data);
  } catch (err) { next(err); }
});

router.put('/:id', auth, permit('INSTRUCTOR'), async (req, res, next) => {
  try {
    const { error, value } = updateCourseSchema.validate(req.body);
    if (error) throw error;
    const data = await service.update(req.params.id, req.user.sub, value);
    await redisClient.flushdb();
    res.json(data);
  } catch (err) { next(err); }
});

router.delete('/:id', auth, permit('INSTRUCTOR'), async (req, res, next) => {
  try {
    const data = await service.delete(req.params.id, req.user.sub);
    await redisClient.flushdb();
    res.json(data);
  } catch (err) { next(err); }
});

module.exports = router;
