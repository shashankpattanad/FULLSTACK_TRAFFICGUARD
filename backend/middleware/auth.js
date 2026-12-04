/**
 * Simple session-header middleware (no JWT).
 * Reads x-user-id and x-user-role headers sent by the frontend.
 */
function protect(req, res, next) {
  const userId = req.headers["x-user-id"];
  const role = req.headers["x-user-role"] || "user";

  if (!userId) {
    return res.status(401).json({ message: "Not authorized. Please log in." });
  }

  req.auth = { id: userId, role };
  return next();
}

/**
 * Restricts an endpoint to authenticated Traffic Administrators only.
 */
function requireAdmin(req, res, next) {
  if (!req.auth || req.auth.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admin role required." });
  }
  return next();
}

module.exports = { protect, requireAdmin };
