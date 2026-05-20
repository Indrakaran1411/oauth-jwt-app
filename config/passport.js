const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
  },
  (accessToken, refreshToken, profile, done) => {
    // This runs after Google authenticates the user.
    // accessToken = Google's token (we don't need this)
    // profile     = user's Google profile

    // Build a minimal user object from the Google profile
    const user = {
      googleId: profile.id,
      displayName: profile.displayName,
      email: profile.emails[0].value,
      avatar: profile.photos[0].value
    };

    // In a real app: upsert user in your DB here
    // const user = await User.findOrCreate({ googleId: profile.id, ...});

    return done(null, user);  // pass user to the route handler
  }
));

module.exports = passport;