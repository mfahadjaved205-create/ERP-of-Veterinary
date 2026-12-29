
const express = require("express");
const router = express.Router();

const {
  registerOwner,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getMe
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  ownerRegisterSchema,
  loginSchema
} = require("../validators/authValidator");

// Public: Initial Clinic Owner Registration
router.post(
  "/register-owner",
  validate(ownerRegisterSchema),
  registerOwner
);

// Public: Login
router.post(
  "/login",
  validate(loginSchema),
  loginUser
);

// Public: Refresh Access Token
router.post("/refresh", refreshAccessToken);

// Public: Logout
router.post("/logout", logoutUser);

// Protected: Logged-in User Profile
router.get("/me", protect, getMe);

// Protected: Admin Test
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
