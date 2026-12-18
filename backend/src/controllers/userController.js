const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');

// GET /api/users  -> list all users (owner, manager)
exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find().populate('role').sort('-createdAt');
    res.json(users.map((u) => ({
      id: u._id, name: u.name, email: u.email, role: u.role.roleName, status: u.status,
    })));
  } catch (err) { next(err); }
};

// POST /api/users  -> create user (owner only)   body: { name, email, password, role }
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if ([name, email, password, role].some((v) => typeof v !== 'string' || !v.trim())) {
      return res.status(400).json({ message: 'name, email, password and role are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    const roleDoc = await Role.findOne({ roleName: role });
    if (!roleDoc) return res.status(400).json({ message: 'Unknown role' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: roleDoc._id });
    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: role });
  } catch (err) { next(err); }
};

// GET /api/users/roles -> list of role names (for the dropdown on the frontend)
exports.listRoles = async (req, res, next) => {
  try { res.json((await Role.find()).map((r) => r.roleName)); } catch (err) { next(err); }
};
