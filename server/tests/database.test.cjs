const { test } = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const request = require('supertest');
process.env.SECRET_KEY = 'test-only-database-secret-at-least-32-chars';
const { createApp } = require('../app');
const User = require('../models/userSchema');
test('MongoDB registration, login, authenticated access, and persistent logout', { timeout: 180000 }, async () => {
  const mongo = await MongoMemoryServer.create();
  try {
    await mongoose.connect(mongo.getUri());
    const app = createApp();
    const registration = await request(app).post('/register').send({ fname: 'Test', email: 'test@example.test', password: 'a-long-test-password', cpassword: 'a-long-test-password' });
    assert.equal(registration.status, 201);
    const stored = await User.findOne({ email: 'test@example.test' });
    assert.notEqual(stored.password, 'a-long-test-password');
    const login = await request(app).post('/login').send({ email: 'test@example.test', password: 'a-long-test-password' });
    assert.equal(login.status, 201);
    const token = login.body.result.token;
    assert.equal((await request(app).get('/validuser').auth(token, { type: 'bearer' })).status, 201);
    assert.equal((await request(app).get('/logout').auth(token, { type: 'bearer' })).status, 200);
    assert.equal((await request(app).get('/validuser').auth(token, { type: 'bearer' })).status, 401);
    await User.updateOne({ _id: stored._id }, { $unset: { credentialsVersion: 1 } });
    assert.equal((await request(app).post('/login').send({ email: 'test@example.test', password: 'a-long-test-password' })).status, 401);
  } finally { await mongoose.disconnect(); await mongo.stop(); }
});
