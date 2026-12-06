
const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

// Session configuration
app.use(
  "/customer",
  session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
  })
);

// JWT authentication middleware
app.use("/customer/auth/*", function auth(req, res, next) {

  // Get JWT from the session
  const token = req.session.authorization &&
                req.session.authorization.accessToken;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized. Please login first."
    });
  }

  // Verify JWT
  jwt.verify(token, "access_secret", (err, decoded) => {

    if (err) {
      return res.status(403).json({
        message: "Invalid or expired token."
      });
    }

    req.user = decoded;
    next();
  });
});

const PORT = 5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

