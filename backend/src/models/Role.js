// Role collection  (ER diagram: Role -> role_id, role_name, permissions)
const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  roleName: {
    type: String,
    required: true,
    unique: true,
    enum: ['owner', 'manager', 'cashier', 'inventory', 'karigar'],
  },
  permissions: { type: [String], default: [] },
});

module.exports = mongoose.model('Role', roleSchema);
