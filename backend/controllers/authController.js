
const Clinic = require("../models/Clinic");
const Counter = require("../models/Counter");
const Setup = require("../models/Setup");
const User = require("../models/User");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const REFRESH_TOKEN_EXPIRY = "7d";
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

// Generate Access Token (15 minutes)
// Generate Access Token (10 hours)
const generateToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "10h"
    }
  );
};

// Generate Refresh Token (7 days)
const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      userId: user._id
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: REFRESH_TOKEN_EXPIRY
    }
  );
};

// Hash Refresh Token before database storage
const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

// Set HTTP-only Refresh Token Cookie
const setRefreshCookie = (res, token) => {
  res.cookie("vetcare_refresh_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: REFRESH_COOKIE_MAX_AGE
  });
};

// Clear Refresh Token Cookie
const clearRefreshCookie = (res) => {
  res.clearCookie("vetcare_refresh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth"
  });
};

// Register First Clinic Owner
const registerOwner = async (req, res) => {
  let session;

  try {
    const {
      name,
      email,
      password,
      phone,
      clinicName,
      clinicEmail,
      clinicPhone,
      address,
      clinicType
    } = req.body;

    if (
      !name || !email || !password ||
      !phone || !clinicName || !clinicEmail ||
      !clinicPhone || !address
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required owner and clinic details"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedClinicEmail = clinicEmail.toLowerCase().trim();
    const hashedPassword = await bcrypt.hash(password, 12);

    session = await User.startSession();

    let ownerResult;

    await session.withTransaction(async () => {
      const setup = await Setup.findById("initial_setup")
        .session(session);

      const existingClinics = await Clinic.countDocuments({})
        .session(session);

      const existingUsers = await User.countDocuments({})
        .session(session);

      if (setup || existingClinics > 0 || existingUsers > 0) {
        const error = new Error(
          "Initial setup has already been completed"
        );
        error.statusCode = 403;
        throw error;
      }

      const existingUser = await User.findOne({
        email: normalizedEmail
      }).session(session);

      if (existingUser) {
        const error = new Error("Owner email already exists");
        error.statusCode = 409;
        throw error;
      }

      const counter = await Counter.findOneAndUpdate(
        { name: "clinicId" },
        { $inc: { sequence: 1 } },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
          session
        }
      );

      const [clinic] = await Clinic.create(
        [{
          clinicId: counter.sequence,
          name: clinicName.trim(),
          email: normalizedClinicEmail,
          phone: clinicPhone.trim(),
          address: address.trim(),
          clinicType: clinicType || "clinic"
        }],
        { session }
      );

      const [owner] = await User.create(
        [{
          name: name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          phone: phone.trim(),
          clinicId: clinic.clinicId,
          role: "admin",
          status: "active"
        }],
        { session }
      );

      await Setup.create(
        [{
          _id: "initial_setup",
          completedAt: new Date()
        }],
        { session }
      );

      ownerResult = {
        ownerId: owner._id,
        clinicId: clinic.clinicId
      };
    });

    return res.status(201).json({
      success: true,
      message: "Clinic owner registered successfully",
      data: ownerResult
    });

  } catch (error) {
    console.error("Owner Registration Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Owner registration failed"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      role: "admin"
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const clinic = await Clinic.findOne({
      clinicId: user.clinicId,
      status: "active"
    });

    if (!clinic) {
      return res.status(403).json({
        success: false,
        message: "Your clinic is not active"
      });
    }

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    setRefreshCookie(res, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          clinicId: user.clinicId,
          role: user.role,
          status: user.status
        }
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Refresh Access Token
const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies?.vetcare_refresh_token;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is missing"
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );
    } catch (error) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token"
      });
    }

    const user = await User.findOne({
      _id: decoded.userId,
      role: "admin"
    }).select("+refreshTokenHash");

    if (!user || user.status !== "active" || !user.refreshTokenHash) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Session is invalid. Please login again."
      });
    }

    const clinic = await Clinic.findOne({
      clinicId: user.clinicId,
      status: "active"
    });

    if (!clinic) {
      user.refreshTokenHash = null;
      await user.save();
      clearRefreshCookie(res);

      return res.status(403).json({
        success: false,
        message: "Your clinic is not active"
      });
    }

    const incomingHash = Buffer.from(
      hashRefreshToken(refreshToken),
      "hex"
    );

    const storedHash = Buffer.from(
      user.refreshTokenHash,
      "hex"
    );

    if (
      incomingHash.length !== storedHash.length ||
      !crypto.timingSafeEqual(incomingHash, storedHash)
    ) {
      clearRefreshCookie(res);

      return res.status(401).json({
        success: false,
        message: "Refresh token does not match"
      });
    }

    // Rotate refresh token after successful verification
    const newAccessToken = generateToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshTokenHash = hashRefreshToken(newRefreshToken);
    await user.save();

    setRefreshCookie(res, newRefreshToken);

    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        token: newAccessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          clinicId: user.clinicId,
          role: user.role,
          status: user.status
        }
      }
    });

  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not refresh session"
    });
  }
};

// Logout User
const logoutUser = async (req, res) => {
  try {
    const refreshToken = req.cookies?.vetcare_refresh_token;

    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET
        );

        const user = await User.findById(decoded.userId)
          .select("+refreshTokenHash");

        if (
          user &&
          user.refreshTokenHash === hashRefreshToken(refreshToken)
        ) {
          user.refreshTokenHash = null;
          await user.save();
        }
      } catch (error) {
        // Invalid or expired token: still clear the cookie.
      }
    }

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logout successful"
    });

  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed"
    });
  }
};

// Get Logged-in User Profile
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        clinicId: req.user.clinicId,
        role: req.user.role,
        status: req.user.status
      }
    });

  } catch (error) {
    console.error("Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  registerOwner,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getMe
};
