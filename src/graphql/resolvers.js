const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { GraphQLError } = require('graphql');
const { User, Profile, AccessLog } = require('../models');

const badInput = (message) => new GraphQLError(message, { extensions: { code: 'BAD_USER_INPUT' } });
const unauthenticated = (message = 'Authentication required') => new GraphQLError(message, { extensions: { code: 'UNAUTHENTICATED' } });
const forbidden = (message) => new GraphQLError(message, { extensions: { code: 'FORBIDDEN' } });

async function writeAccessLog({ email, outcome, message, userId = null, ipAddress = null }) {
  await AccessLog.create({ email, outcome, message, userId, ipAddress });
}
function createToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}
async function publicUser(user) {
  const profile = await Profile.findOne({ userId: user._id });
  return { ...user.toObject(), id: user.id, profile };
}

const resolvers = {
  Query: {
    me: async (_, __, { user }) => {
      if (!user) throw unauthenticated();
      const active = await User.findById(user._id);
      if (!active || !active.isActive) throw unauthenticated('User account is deactivated');
      return publicUser(active);
    },
    users: async (_, __, { user }) => {
      if (!user) throw unauthenticated();
      if (user.role !== 'ADMIN') throw forbidden('Admin access required');
      const users = await User.find({ isActive: true }).sort({ createdAt: -1 });
      return Promise.all(users.map(publicUser));
    }
  },
  Mutation: {
    register: async (_, { input }, { ipAddress }) => {
      const username = input.username.trim();
      const email = input.email.trim().toLowerCase();
      if (input.password.length < 6) throw badInput('Password must be at least 6 characters');
      if (username.length < 3) throw badInput('Username must be at least 3 characters');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badInput('A valid email is required');
      if (await User.exists({ $or: [{ username }, { email }] })) throw badInput('Username or email is already registered');
      const passwordHash = await bcrypt.hash(input.password, 12);
      const user = await User.create({ username, email, passwordHash, role: 'USER' });
      await Profile.create({ userId: user._id });
      await writeAccessLog({ email, outcome: 'SUCCESS', message: 'Registration successful', userId: user._id, ipAddress });
      return { token: createToken(user), user: await publicUser(user) };
    },
    login: async (_, { email: rawEmail, password }, { ipAddress }) => {
      const email = rawEmail.trim().toLowerCase();
      const user = await User.findOne({ email }).select('+passwordHash');
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        await writeAccessLog({ email, outcome: 'FAILED', message: 'Invalid credentials', userId: user?._id || null, ipAddress });
        throw unauthenticated('Invalid credentials');
      }
      if (!user.isActive) {
        await writeAccessLog({ email, outcome: 'FAILED', message: 'User account is deactivated', userId: user._id, ipAddress });
        throw forbidden('User account is deactivated');
      }
      await writeAccessLog({ email, outcome: 'SUCCESS', message: 'Login successful', userId: user._id, ipAddress });
      return { token: createToken(user), user: await publicUser(user) };
    },
    updateMyProfile: async (_, { input }, { user }) => {
      if (!user) throw unauthenticated();
      const active = await User.findById(user._id);
      if (!active || !active.isActive) throw unauthenticated('User account is deactivated');
      const profile = await Profile.findOneAndUpdate({ userId: active._id }, { $set: input }, { new: true, upsert: true, runValidators: true });
      return { ...active.toObject(), id: active.id, profile };
    },
    deactivateUser: async (_, { userId }, { user }) => {
      if (!user) throw unauthenticated();
      if (user.role !== 'ADMIN') throw forbidden('Admin access required');
      const target = await User.findByIdAndUpdate(userId, { isActive: false, deletedAt: new Date() }, { new: true });
      if (!target) throw new GraphQLError('User not found', { extensions: { code: 'NOT_FOUND' } });
      return publicUser(target);
    }
  },
  User: {
    deletedAt: (user) => user.deletedAt ? new Date(user.deletedAt).toISOString() : null,
    profile: async (user) => user.profile || Profile.findOne({ userId: user._id || user.id })
  },
  AccessLog: { id: (log) => log.id, createdAt: (log) => log.createdAt.toISOString() }
};

module.exports = { resolvers, createToken };
