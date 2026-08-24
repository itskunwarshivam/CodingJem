// CodingJem — JWT Auth Middleware (Supabase version)
require('dotenv').config();
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');
const { toApi } = require('../utils/transform');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ success: false, error: 'Not authorised — no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, mobile, role, state, district, commodity, avatar_url, is_verified, approval_status, suspension_status')
      .eq('id', decoded.id)
      .single();

    if (error || !user) return res.status(401).json({ success: false, error: 'Token invalid — user not found' });

    req.user = toApi(user);   // camelCase + _id
    req.user.id = user.id;    // keep raw UUID for Supabase queries
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Token invalid or expired' });
  }
};

const optionalAuth = async (req, res, next) => {
  try { await protect(req, res, next); } catch { next(); }
};

const authorise = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ success: false, error: `Role '${req.user?.role}' not permitted` });
  }
  next();
};

module.exports = { protect, optionalAuth, authorise };
