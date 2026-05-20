const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

// ROUTE 1: Kick off the OAuth2 flow
// When the user clicks "Login with Google", send them here.
// Passport redirects the browser to Google's login page.
router.get('/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],   // what data we want from Google
    session: false                 // no Passport sessions — we use JWT
  })
);

// ROUTE 2: Google redirects the user back here after login
router.get('/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/auth/login-failed'
  }),
  (req, res) => {
    // req.user = { googleId, displayName, email, avatar }
    // from your Passport strategy's done(null, user)

    const payload = {
      userId: req.user.googleId,
      username: req.user.displayName,
      email: req.user.email
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '1h' }
    );

    // Redirect back to the frontend with the token in the URL
    res.redirect(`/?token=${token}`);
  }
);

// Fallback if auth fails
router.get('/login-failed', (req, res) => {
  res.status(401).json({ error: 'Google login failed' });
});

// GET /auth/dashboard — JWT protected
router.get('/dashboard', verifyToken, (req, res) => {
    res.json({
        message: `Hello, ${req.user.username}!`,
        email: req.user.email,
        userId: req.user.userId
    });
});

module.exports = router;