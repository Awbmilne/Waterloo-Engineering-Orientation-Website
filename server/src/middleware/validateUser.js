const jwt = require("jsonwebtoken");

// Middleware for forcing authentication for API endpoints
function validateUser(req, res, next) {
  // Check for valid token
  const token = req.cookies[process.env.AUTH_COOKIE_NAME];
  if (token) {
    try {
      // Verify and decode the JWT token
      const decoded = jwt.verify(token, process.env.SESSION_SECRET);
      req.watiam = decoded.watiam; // Attach watiam to request
      req.colour_team = decoded.colour_team; // Attach colourTeam to request
      req.position = decoded.position; // Attach role to request
      return next();
    } catch (error) {
      // If token is invalid, force user to login
      return res.status(401).send({
        message: "Unauthorized",
      });
    }
  }

  // Else return error
  return res.status(401).send({
    message: "Unauthorized",
  });
}

module.exports = validateUser;
