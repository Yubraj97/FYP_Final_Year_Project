const jwt = require('jsonwebtoken');
const User = require('../models/User');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role.roleName });

// POST /api/auth/login   body: { email, password }
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    // typeof check blocks NoSQL injection such as { "email": { "$ne": "" } }
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .populate('role');

    // same message for wrong email or wrong password (do not leak which one is wrong)
    if (!user || user.status !== 'active' || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });
    res.json({ token, user: publicUser(user) });
  } catch (err) { next(err); }
};

// GET /api/auth/me   (needs token)
exports.me = (req, res) => res.json({ user: publicUser(req.user) });
