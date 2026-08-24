// CodingJem — Auth & ID Helpers
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const hashPassword = (plain) => bcrypt.hash(plain, 10);
const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);

const signToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

const genId = (prefix) => {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${new Date().getFullYear()}-${rand}`;
};

module.exports = { hashPassword, verifyPassword, signToken, genId };
