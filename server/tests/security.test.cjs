const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
process.env.SECRET_KEY = 'test-only-secret-that-is-at-least-32-characters';
process.env.GOOGLE_CLIENT_ID = 'test-client-id';
const User = require('../models/userSchema');
const authenticate = require('../middleware/authenticate');
const { createRouter } = require('../routes/router');
const { createApp } = require('../app');
const originalFind = User.findOne;
afterEach(() => { User.findOne = originalFind; });
function app(deps = {}) { const app = express(); app.use(express.json()); app.use(createRouter(deps)); return app; }
test('rejects submitted Google email without a verified ID token', async () => {
  let called = false;
  const res = await request(app({ verifyGoogle: () => { called = true; } })).post('/googleLogin').send({ email: 'victim@example.test', fname: 'Fake' });
  assert.equal(res.status, 400); assert.equal(called, false);
});
test('rejects invalid Google ID token', async () => {
  const res = await request(app({ verifyGoogle: async () => { throw Error('invalid'); } })).post('/googleLogin').send({ credential: 'invalid' });
  assert.equal(res.status, 401);
});
test('does not auto-link an existing local account by Google email', async () => {
  const res = await request(app({ User: { findOne: async query => query.googleSub ? null : { _id: 'existing' } }, verifyGoogle: async () => ({ getPayload: () => ({ sub: 'verified-sub', email_verified: true, email: 'owner@example.test' }) }) })).post('/googleLogin').send({ credential: 'test' });
  assert.equal(res.status, 409);
});
test('rejects unverified Google email', async () => {
  const res = await request(app({ verifyGoogle: async () => ({ getPayload: () => ({ sub: 'sub', email_verified: false, email: 'owner@example.test' }) }) })).post('/googleLogin').send({ credential: 'test' });
  assert.equal(res.status, 401);
});
test('verified Google account uses subject and omits sensitive fields', async () => {
  const user = { _id: 'id', fname: 'Name', email: 'owner@example.test', password: 'hidden', tokens: ['hidden'], generateAuthtoken: async () => 'new-session' };
  let query;
  const res = await request(app({ User: { findOne: async q => { query = q; return user; } }, verifyGoogle: async () => ({ getPayload: () => ({ sub: 'verified-sub', email_verified: true, email: user.email }) }) })).post('/googleLogin').send({ credential: 'test' });
  assert.deepEqual(query, { googleSub: 'verified-sub' }); assert.equal(res.status, 200); assert.equal(res.body.user.password, undefined); assert.equal(res.body.user.tokens, undefined);
});
test('login rejects object query injection before database access', async () => {
  const res = await request(app({ User: { findOne: () => { throw Error('must not query'); } } })).post('/login').send({ email: { $ne: null }, password: 'x' });
  assert.equal(res.status, 422);
});
test('login returns only public profile and newly issued token', async () => {
  const password = await bcrypt.hash('long-test-password', 4);
  const user = { _id: 'id', fname: 'Name', email: 'a@example.test', password, credentialsVersion: 1, tokens: ['old-token'], generateAuthtoken: async () => 'new-token' };
  const res = await request(app({ User: { findOne: async () => user } })).post('/login').send({ email: user.email, password: 'long-test-password' });
  assert.equal(res.status, 201); assert.equal(res.body.result.userValid.password, undefined); assert.equal(res.body.result.userValid.tokens, undefined);
});
test('unknown login terminates with generic unauthorized response', async () => {
  const res = await request(app({ User: { findOne: async () => null } })).post('/login').send({ email: 'a@example.test', password: 'password' }); assert.equal(res.status, 401);
});
test('revoked tokens cannot authenticate despite a valid signature', async () => {
  const token = jwt.sign({ _id: 'id' }, process.env.SECRET_KEY, { algorithm: 'HS256', issuer: 'portfolio-builder', audience: 'portfolio-builder-client', expiresIn: '1h' });
  let query; User.findOne = async q => { query = q; return null; };
  const a = express(); a.get('/', authenticate, (req, res) => res.sendStatus(200));
  assert.equal((await request(a).get('/').set('Authorization', `Bearer ${token}`)).status, 401); assert.equal(query['tokens.token'], token);
});
test('logout persists removal before reporting success', async () => {
  let saved = false; const user = { tokens: [{ token: 'old' }, { token: 'other' }], save: async () => { saved = true; } };
  const res = await request(app({ authenticate: (req, res, next) => { Object.assign(req, { rootUser: user, token: 'old' }); next(); } })).get('/logout');
  assert.equal(res.status, 200); assert.equal(saved, true); assert.deepEqual(user.tokens, [{ token: 'other' }]);
});
test('resume upload requires authentication before parsing', async () => {
  const res = await request(createApp()).post('/api/resume-analysis').attach('resumeFile', Buffer.from('%PDF-data'), 'resume.pdf'); assert.equal(res.status, 401);
});
test('oversized JSON is rejected and arbitrary origin is not reflected', async () => {
  const res = await request(createApp()).post('/login').set('Origin', 'https://attacker.example').send({ email: 'x'.repeat(70000) }); assert.equal(res.status, 413); assert.notEqual(res.headers['access-control-allow-origin'], 'https://attacker.example');
});
