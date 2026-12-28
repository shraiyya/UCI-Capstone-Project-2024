const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const { OAuth2Client } = require('google-auth-library');
const rateLimit = require('express-rate-limit');
const defaultUser = require('../models/userSchema');
const defaultResume = require('../models/resumeSchema');
const defaultAuthenticate = require('../middleware/authenticate');
const publicUser = user => ({ _id: user._id, fname: user.fname, email: user.email });
const text = value => typeof value === 'string' && value.length > 0;
function createRouter({ User = defaultUser, Resume = defaultResume, authenticate = defaultAuthenticate,
  verifyGoogle = credential => new OAuth2Client().verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID }) } = {}) {
  const router = express.Router();
  router.use(['/register', '/login', '/googleLogin'], rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
  router.post('/register', async (req, res) => {
    const { fname, email, password, cpassword } = req.body;
    if (![fname, email, password, cpassword].every(text) || password.length < 12 || Buffer.byteLength(password) > 72 || password !== cpassword || fname.length > 120 || email.length > 254)
      return res.status(422).json({ error: 'Use a valid name, email, and matching password of 12–72 bytes' });
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ error: 'Account already exists; sign in' });
      const user = new User({ fname, email: normalizedEmail, password, credentialsVersion: 1 });
      await user.save();
      const token = await user.generateAuthtoken();
      res.status(201).json({ status: 201, storeData: publicUser(user), token });
    } catch { res.status(422).json({ error: 'Registration unsuccessful' }); }
  });
  router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!text(email) || !text(password) || email.length > 254 || Buffer.byteLength(password) > 72)
      return res.status(422).json({ error: 'Email and password required' });
    try {
      const user = await User.findOne({ email: email.trim().toLowerCase() });
      if (!user || user.credentialsVersion !== 1 || user.googleSub || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ error: 'Invalid credentials' });
      const token = await user.generateAuthtoken();
      res.status(201).json({ status: 201, result: { userValid: publicUser(user), token } });
    } catch { res.status(401).json({ error: 'Invalid credentials' }); }
  });
  router.post('/googleLogin', async (req, res) => {
    if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ error: 'Google sign-in is not configured' });
    if (!text(req.body.credential)) return res.status(400).json({ error: 'Google ID token required' });
    try {
      const ticket = await verifyGoogle(req.body.credential);
      const profile = ticket.getPayload();
      if (!profile?.sub || !profile.email_verified || !text(profile.email)) return res.status(401).json({ error: 'Verified Google account required' });
      let user = await User.findOne({ googleSub: profile.sub });
      if (!user) {
        // Never auto-link an existing local account solely by its email address.
        if (await User.findOne({ email: profile.email.toLowerCase() })) return res.status(409).json({ error: 'Existing account requires an authenticated account-linking process' });
        user = new User({ googleSub: profile.sub, credentialsVersion: 1, fname: profile.name || profile.email, email: profile.email.toLowerCase(), password: crypto.randomBytes(32).toString('hex') });
        await user.save();
      }
      const token = await user.generateAuthtoken();
      res.json({ status: 200, user: publicUser(user), token });
    } catch { res.status(401).json({ error: 'Google verification failed' }); }
  });
  router.get('/validuser', authenticate, (req, res) => res.status(201).json({ status: 201, ValidUserOne: publicUser(req.rootUser) }));
  router.get('/api/getResume', authenticate, async (req, res) => {
    try { res.status(201).json({ status: 201, getResume: await Resume.findOne({ token: req.token }) }); }
    catch { res.status(500).json({ error: 'Unable to retrieve resume' }); }
  });
  router.get('/logout', authenticate, async (req, res) => {
    try {
      req.rootUser.tokens = req.rootUser.tokens.filter(entry => entry.token !== req.token);
      await req.rootUser.save();
      res.clearCookie('usercookie');
      res.json({ status: 200 });
    } catch { res.status(500).json({ error: 'Unable to end session' }); }
  });
  return router;
}
module.exports = createRouter();
module.exports.createRouter = createRouter;
