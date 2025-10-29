const Joi = require('joi');

exports.createCourseSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(''),
  price: Joi.number().min(0)
});

exports.updateCourseSchema = Joi.object({
  title: Joi.string(),
  description: Joi.string().allow(''),
  price: Joi.number().min(0)
}).min(1);
