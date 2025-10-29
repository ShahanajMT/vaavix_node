const Course = require('../models/course');

exports.create = async (instructorId, dto) => {
  return Course.create({ ...dto, instructor: instructorId });
};

exports.list = async (page = 1, perPage = 10, search = '') => {
  const skip = (page - 1) * perPage;
  const query = search ? { title: new RegExp(search, 'i') } : {};
  const [items, total] = await Promise.all([
    Course.find(query).populate('instructor', 'name email').skip(skip).limit(perPage),
    Course.countDocuments(query)
  ]);
  return { items, total, page, perPage };
};

exports.get = async (id) => {
  const course = await Course.findById(id).populate('instructor', 'name email');
  if (!course) { const e = new Error('Course not found'); e.status = 404; throw e; }
  return course;
};

exports.update = async (id, instructorId, dto) => {
  const course = await Course.findById(id);
  if (!course) throw new Error('Course not found');
  if (course.instructor.toString() !== instructorId) throw new Error('Forbidden');
  Object.assign(course, dto);
  return course.save();
};

exports.delete = async (id, instructorId) => {
  const course = await Course.findById(id);
  if (!course) throw new Error('Course not found');
  if (course.instructor.toString() !== instructorId) throw new Error('Forbidden');
  return course.deleteOne();
};
