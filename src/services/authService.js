const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { jwtSecret } = require('../config');

exports.register = async ({ name, email, password, role }) => {
  const exists = await User.findOne({ email });
  if (exists) {
    const e = new Error('Email already registered');
    e.status = 400;
    throw e;
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, role });
  const token = signToken(user);
  return { user, token };
};

exports.login = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error('Invalid credentials');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error('Invalid credentials');

  const token = signToken(user);
  return { token };
};

function signToken(user) {
  return jwt.sign({ sub: user._id, email: user.email, role: user.role }, jwtSecret, { expiresIn: '7d' });
}
