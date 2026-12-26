
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getMe
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const validate = require("../middleware/validateMiddleware");

const {
  registerSchema,
  loginSchema
} = require("../validators/authValidator");

// Public routes
router.post(
  "/register",
  validate(registerSchema),
  registerUser
);

router.post(
  "/login",
  validate(loginSchema),
  loginUser
);

// Authenticated route
router.get("/me", protect, getMe);

// Admin-only test route
router.get(
  "/admin-test",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Admin! You have permission.",
      role: req.user.role
    });
  }
);

module.exports = router;
