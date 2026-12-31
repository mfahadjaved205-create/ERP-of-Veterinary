
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Update logged-in owner's personal profile
const updateOwnerProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Name must contain at least 2 characters"
        });
      }

      updateData.name = name.trim();
    }

    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email"
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user._id }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "This email is already in use"
        });
      }

      updateData.email = normalizedEmail;
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid phone number"
        });
      }

      updateData.phone = phone.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No profile information provided"
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "admin"
      },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner account not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        clinicId: user.clinicId,
        role: user.role,
        status: user.status
      }
    });

  } catch (error) {
    console.error("Update Owner Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not update profile"
    });
  }
};

// Change logged-in owner's password
const changeOwnerPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please fill all password fields"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirmation do not match"
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password"
      });
    }

    const user = await User.findOne({
      _id: req.user._id,
      role: "admin"
    }).select("+password +refreshTokenHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner account not found"
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    // Revoke the old refresh session after password change
    user.refreshTokenHash = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });

  } catch (error) {
    console.error("Change Owner Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not change password"
    });
  }
};

module.exports = {
  updateOwnerProfile,
  changeOwnerPassword
};
