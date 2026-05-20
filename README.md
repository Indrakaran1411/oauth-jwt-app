# OAuth 2.0 with JWT Authentication Notes

This document provides a comprehensive overview of how the Google OAuth 2.0 and JSON Web Token (JWT) authentication flow has been implemented in this Node.js/Express application.

## 🏗️ Architecture Overview

The application utilizes **Passport.js** to handle the heavy lifting of the OAuth 2.0 protocol with Google, and **jsonwebtoken (jwt)** to maintain stateless, secure sessions via tokens instead of traditional server-side cookies.

### Key Components

- **`server.js`**: The main entry point. It sets up the Express application, serves the frontend UI (`public/index.html`), initializes Passport, and mounts the authentication routes.
- **`config/passport.js`**: Configures the `GoogleStrategy`. It defines what to do once Google successfully identifies the user (extracting the Google ID, email, name, and avatar).
- **`routes/auth.js`**: Contains the route handlers for initiating the login flow, receiving the callback from Google, and serving the protected dashboard route.
- **`middleware/verifyToken.js`**: A custom Express middleware function that intercepts incoming requests to protected routes. It checks for a valid JWT in the `Authorization` header and decodes it.

---

## 🔄 The Authentication Flow

The flow follows a standard modern "Stateless OAuth" pattern:

> [!NOTE]
> The traditional OAuth flow relies on session cookies to keep users logged in. By switching to JWTs, this backend becomes fully stateless and can easily serve decoupled clients (like Mobile apps, React SPAs, etc.).

### Step 1: Initiating Login (`GET /auth/google`)
When the user clicks "Login with Google", the frontend directs them to this route.
- Passport intercepts the request and immediately redirects the user to Google's consent screen.
- We request specific `scopes`: `['profile', 'email']`.

### Step 2: The Callback (`GET /auth/google/callback`)
After the user grants permission, Google redirects them back to our server at this specific endpoint, attaching a temporary authorization `code` in the URL.
- Passport automatically exchanges this `code` for an access token and fetches the user's profile data from Google.
- Our custom callback function in `config/passport.js` executes, formatting the user data.

### Step 3: Minting the JWT
Still inside the callback route handler (`routes/auth.js`):
- Instead of creating a session cookie (which is disabled by `session: false`), the server creates a **JSON Web Token**.
- The JWT payload contains the user's `userId`, `username`, and `email`.
- The token is signed using a secret key (`JWT_SECRET` in `.env`).
- Finally, the server redirects the user back to the frontend homepage (`/?token=...`), attaching the newly minted JWT in the query string.

### Step 4: Accessing Protected Routes (`GET /auth/dashboard`)
To access a protected resource, the client must prove its identity.
- The frontend extracts the token from the URL and saves it (e.g., in `localStorage`).
- It then makes a request to `/auth/dashboard`, adding the header:
  `Authorization: Bearer <your_jwt_token>`
- The `verifyToken` middleware intercepts the request, verifies the signature using the `JWT_SECRET`, and extracts the payload.
- If valid, the route handler executes and returns the sensitive data.

---

## 🔒 Security Considerations

> [!WARNING]
> Security Best Practices for Production Environments

1. **Keep Secrets Secret**: Never commit your `.env` file or expose your `JWT_SECRET` and `GOOGLE_CLIENT_SECRET`.
2. **Token Storage**: In the demo, the token is stored in `localStorage`. For high-security applications, consider storing tokens in `HttpOnly` secure cookies to mitigate Cross-Site Scripting (XSS) attacks.
3. **Token Expiration**: JWTs cannot be easily revoked. Ensure your tokens have a short expiration time (e.g., `1h` or `15m`) and implement a Refresh Token mechanism for long-lived sessions.
4. **HTTPS Everywhere**: Always serve your application over HTTPS to prevent attackers from intercepting the token in transit.
