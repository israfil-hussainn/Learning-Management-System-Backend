export const authorizeRoles = (...roles) => async (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Login first" });

  if (req.user.role === "Admin") return next(); // Admin auto access

  if (req.user.role === "Teacher" && roles.includes("Teacher")) return next();

  return res.status(403).json({ message: "Access denied" });
};
