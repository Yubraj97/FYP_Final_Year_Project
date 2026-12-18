// Run once:  npm run seed   -> creates the 5 roles and the first Owner account.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Role = require('../models/Role');
const User = require('../models/User');

const ROLES = {
  owner: ['all'],
  manager: ['users:read', 'products', 'inventory', 'customers', 'reports'],
  cashier: ['pricing', 'pos', 'customers'],
  inventory: ['products', 'inventory'],
  karigar: ['orders', 'repairs'],
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const [roleName, permissions] of Object.entries(ROLES)) {
    await Role.findOneAndUpdate({ roleName }, { roleName, permissions }, { upsert: true });
  }
  const ownerRole = await Role.findOne({ roleName: 'owner' });
  const email = process.env.SEED_OWNER_EMAIL.toLowerCase();
  if (!(await User.findOne({ email }))) {
    await User.create({
      name: process.env.SEED_OWNER_NAME, email,
      passwordHash: await bcrypt.hash(process.env.SEED_OWNER_PASSWORD, 10),
      role: ownerRole._id,
    });
    console.log('Owner created:', email);
  } else console.log('Owner already exists');
  console.log('Roles ready:', Object.keys(ROLES).join(', '));
  await mongoose.disconnect();
})();
