const Queue = require('bull');
const { redis } = require('../config');
const Enrollment = require('../models/enrollment');
const User = require('../models/user');
const Course = require('../models/course');
const connectDB = require('../db/mongoose');

connectDB();
const queue = new Queue('welcome', { redis });

queue.process(async (job) => {
  const { enrollmentId } = job.data;
  const enrollment = await Enrollment.findById(enrollmentId).populate('student course');
  if (!enrollment) return console.warn('Enrollment not found');
  console.log(`📧 Sending welcome email to ${enrollment.student.email} for course "${enrollment.course.title}"`);
});

console.log('Welcome worker started...');