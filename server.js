require('dotenv').config();
const express = require('express');
const passport = require('./config/passport'); // Load and configure passport
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files
app.use(express.static('public'));

// Initialize passport
app.use(passport.initialize());

// Mount the authentication routes
app.use('/auth', authRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});