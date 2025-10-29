const Enrollment = require('../models/enrollment');
const Course = require('../models/course');
const Queue = require('bull');
const { redis } = require('../config');
const welcomeQueue = new Queue('welcome', { redis });

exports.enroll = async (studentId, courseId) => {
  const course = await Course.findById(courseId);
  if (!course) throw new Error('Course not found');

  const exists = await Enrollment.findOne({ student: studentId, course: courseId });
  if (exists) throw new Error('Already enrolled');

  const enrollment = await Enrollment.create({ student: studentId, course: courseId });
  await welcomeQueue.add({ enrollmentId: enrollment._id });
  return enrollment;
};

exports.listForStudent = async (studentId) => {
  return Enrollment.find({ student: studentId }).populate('course');
};
