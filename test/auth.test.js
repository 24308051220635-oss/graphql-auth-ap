const test = require('node:test');
const assert = require('node:assert/strict');
const { resolvers } = require('../src/graphql/resolvers');

test('register rejects passwords shorter than six characters', async () => {
  await assert.rejects(
    resolvers.Mutation.register(null, { input: { username: 'tester', email: 'tester@example.com', password: '12345' } }, {}),
    (error) => error.extensions.code === 'BAD_USER_INPUT' && /at least 6/.test(error.message)
  );
});

test('me rejects requests without an authenticated user', async () => {
  await assert.rejects(
    resolvers.Query.me(null, {}, { user: null }),
    (error) => error.extensions.code === 'UNAUTHENTICATED'
  );
});

test('users rejects a regular USER role', async () => {
  await assert.rejects(
    resolvers.Query.users(null, {}, { user: { role: 'USER' } }),
    (error) => error.extensions.code === 'FORBIDDEN' && error.message === 'Admin access required'
  );
});
