const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 40 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER', required: true },
  isActive: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

const profileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  firstName: { type: String, trim: true, default: '' },
  lastName: { type: String, trim: true, default: '' },
  phone: { type: String, trim: true, default: '' }
}, { timestamps: true });

const accessLogSchema = new mongoose.Schema({
  email: { type: String, lowercase: true, trim: true, required: true, index: true },
  outcome: { type: String, enum: ['SUCCESS', 'FAILED'], required: true },
  message: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  ipAddress: { type: String, default: null }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Profile: mongoose.models.Profile || mongoose.model('Profile', profileSchema),
  AccessLog: mongoose.models.AccessLog || mongoose.model('AccessLog', accessLogSchema)
};
