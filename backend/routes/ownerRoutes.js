const express = require("express");
const router = express.Router();

const {
  createOwner,
  getAllOwners,
  getOwnerById,
  updateOwner,
  deleteOwner
} = require("../controllers/ownerController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createOwnerSchema,
  updateOwnerSchema
} = require("../validators/ownerValidator");

router.get("/", protect, getAllOwners);

router.post(
  "/",
  protect,
  validate(createOwnerSchema),
  createOwner
);

router.put(
  "/:id",
  protect,
  validate(updateOwnerSchema),
  updateOwner
);

router.get("/:id", protect, getOwnerById);

router.delete("/:id", protect, deleteOwner);

module.exports = router;