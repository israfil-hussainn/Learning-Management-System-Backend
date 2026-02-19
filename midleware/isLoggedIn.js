import jwt from "jsonwebtoken";

export const isLoggedIn = async (req, res, next) => {
  try {
    // Accept token from cookie (same-origin) or Authorization header (cross-origin / SPA)
    let token = req.cookies?.token || null;
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized, First You Logged In"
      });
    }

    const payload = jwt.verify(token, process.env.SECRET);

    if (!payload) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized, invalid token"
      });
    }

    req.user = { id: payload.id, email: payload.email, name: payload.name, role: payload.role };
    next();

  } catch (err) {
    return res.status(401).json({
      success: false,
      message: err.message
    });
  }
};
