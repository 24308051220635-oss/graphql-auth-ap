require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { ApolloServer } = require('@apollo/server');
const { startStandaloneServer } = require('@apollo/server/standalone');
const { ApolloServerPluginLandingPageLocalDefault } = require('@apollo/server/plugin/landingPage/default');
const { User } = require('./models');
const typeDefs = require('./graphql/schema');
const { resolvers } = require('./graphql/resolvers');

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginLandingPageLocalDefault()]
  });
  const { url } = await startStandaloneServer(server, {
    listen: { port: Number(process.env.PORT || 4000) },
    context: async ({ req }) => {
      let user = null;
      const auth = req.headers.authorization || '';
      if (auth.startsWith('Bearer ')) {
        try {
          const payload = jwt.verify(auth.slice(7), process.env.JWT_SECRET);
          user = await User.findById(payload.sub);
          if (!user || !user.isActive) user = null;
        } catch (_) {
          user = null;
        }
      }
      return { user, ipAddress: req.socket.remoteAddress || null };
    }
  });
  console.log(`GraphQL server ready at ${url}`);
}
start().catch((error) => { console.error(error); process.exit(1); });
