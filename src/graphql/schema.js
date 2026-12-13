const { parse } = require('graphql');

const typeDefs = parse(`
  type Profile { firstName: String!, lastName: String!, phone: String! }
  type User { id: ID!, username: String!, email: String!, role: String!, isActive: Boolean!, deletedAt: String, profile: Profile }
  type AuthPayload { token: String!, user: User! }
  type AccessLog { id: ID!, email: String!, outcome: String!, message: String!, createdAt: String! }
  input RegisterInput { username: String!, email: String!, password: String! }
  input ProfileInput { firstName: String, lastName: String, phone: String }
  type Query {
    me: User!
    users: [User!]!
  }
  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    updateMyProfile(input: ProfileInput!): User!
    deactivateUser(userId: ID!): User!
  }
`);
module.exports = typeDefs;
