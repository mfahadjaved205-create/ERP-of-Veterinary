
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Clinic = require("../models/Clinic");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token missing"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists"
      });
    }

    // Only clinic owner can access the ERP
    if (user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only the clinic owner can access this ERP"
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Owner account is not active"
      });
    }

    const clinic = await Clinic.findOne({
      clinicId: user.clinicId
    });

    if (!clinic || clinic.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Clinic is not active or does not exist"
      });
    }

    req.user = user;
    req.clinic = clinic;

    next();

  } catch (error) {
    console.error("Authentication Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

module.exports = { protect };
