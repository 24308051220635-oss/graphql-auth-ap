require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Profile } = require('./models');

async function seed() {
  const { MONGODB_URI, ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_USERNAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set MONGODB_URI, ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env');
  if (ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters');
  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  let admin = await User.findOne({ email });
  if (admin) {
    admin.role = 'ADMIN'; admin.isActive = true; admin.deletedAt = null;
    await admin.save();
  } else {
    admin = await User.create({ username: ADMIN_USERNAME.trim(), email, passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'ADMIN' });
  }
  await Profile.updateOne({ userId: admin._id }, { $setOnInsert: { userId: admin._id } }, { upsert: true });
  console.log(`Admin ready: ${admin.email}`);
  await mongoose.disconnect();
}
seed().catch(async (e) => { console.error(e.message); await mongoose.disconnect(); process.exit(1); });
