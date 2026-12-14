
const passport = require('passport');
const User = require('../models/user');

const register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof email !== 'string' || !email.trim() ||
    typeof password !== 'string' || !password
  ) {
    return res.status(400).json({
      message: 'All fields are required'
    });
  }

  try {
    const user = new User({
      name: name.trim(),
      email: email.trim().toLowerCase()
    });

    user.setPassword(password);

    await user.save();

    return res.status(201).json({
      token: user.generateJWT()
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    return res.status(500).json({
      message: 'Registration failed'
    });
  }
};

const login = (req, res, next) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== 'string' || !email.trim() ||
    typeof password !== 'string' || !password
  ) {
    return res.status(400).json({
      message: 'Email and password are required'
    });
  }

  return passport.authenticate(
    'local',
    { session: false },
    (err, user) => {
      if (err) {
        return res.status(500).json({
          message: 'Authentication failed'
        });
      }

      if (!user) {
        return res.status(401).json({
          message: 'Invalid email or password'
        });
      }

      try {
        return res.status(200).json({
          token: user.generateJWT()
        });
      } catch (err) {
        return res.status(500).json({
          message: 'Token generation failed'
        });
      }
    }
  )(req, res, next);
};

module.exports = {
  register,
  login
};
