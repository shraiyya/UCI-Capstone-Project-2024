const jwt = require('jsonwebtoken');
const User = require('../models/userSchema');
module.exports = async (req, res, next) => {
  try {
    const match = /^Bearer ([^ ]+)$/.exec(req.get('authorization') || '');
    if (!match) return res.status(401).json({ status: 401, error: 'Authentication required' });
    const token = match[1];
    const payload = jwt.verify(token, process.env.SECRET_KEY, {
      algorithms: ['HS256'], issuer: 'portfolio-builder', audience: 'portfolio-builder-client'
    });
    const user = await User.findOne({ _id: payload._id, 'tokens.token': token });
    if (!user) return res.status(401).json({ status: 401, error: 'Authentication required' });
    Object.assign(req, { token, rootUser: user, userId: user._id });
    next();
  } catch { res.status(401).json({ status: 401, error: 'Authentication required' }); }
};
